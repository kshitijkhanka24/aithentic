// Aithentic Assignment Grading System - Parts 6, 7, 8
// Gemini API sampling, SageMaker training, and inference
// Using AWS SDK v3

const { S3Client, GetObjectCommand, PutObjectCommand } = require('@aws-sdk/client-s3');
const { SageMakerClient, CreateTrainingJobCommand, DescribeTrainingJobCommand, CreateTransformJobCommand, DescribeTransformJobCommand } = require('@aws-sdk/client-sagemaker');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

// Configure AWS SDK v3
// 🔴 IMPORTANT: Change 'us-east-1' to your AWS region if different
const s3Client = new S3Client({ region: 'us-east-1' });
const sageMakerClient = new SageMakerClient({ region: 'us-east-1' });

// Configure Gemini API
// 🔴 REQUIRED: Set GEMINI_API_KEY environment variable before running
// export GEMINI_API_KEY="your-gemini-api-key-here"
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ===== 🔴 CONFIGURATION: MODIFY THESE WITH YOUR AWS RESOURCES 🔴 =====
const CONFIG = {
  // 🔴 REQUIRED: Replace with your S3 bucket name
  bucketName: 'your-bucket-name',
  
  // 🔴 REQUIRED: Replace with your AWS Account ID (12 digits)
  // Format: arn:aws:iam::123456789012:role/SageMakerRole
  sageMakerRole: 'arn:aws:iam::YOUR_ACCOUNT_ID:role/SageMakerRole',
  
  // 🔴 REQUIRED: Replace with your custom training container URI from ECR
  // Format: 123456789012.dkr.ecr.us-east-1.amazonaws.com/aithentic-training:latest
  trainingContainerUri: 'YOUR_TRAINING_CONTAINER_URI',
  
  // 🔴 REQUIRED: Replace with your deployed SageMaker endpoint name
  // This endpoint should be created before running this script
  sageMakerEndpointName: 'YOUR_SAGEMAKER_ENDPOINT_NAME',
  
  // Local directories (keep as is unless you change folder structure)
  localConvertedDir: './converted',
  localAISamplesDir: './aisamples',
  geminiOutputFile: 'gemini.txt',
  
  // SageMaker configuration
  sageMakerInstance: 'ml.m5.xlarge',  // Change if needed based on your requirements
  sageMakerRegion: 'us-east-1',       // Change if using different AWS region
  trainingJobName: `aithentic-training-${Date.now()}`,
  transformJobName: `aithentic-transform-${Date.now()}`
};
// ===== 🔴 END OF REQUIRED CONFIGURATION 🔴 ===== 

/**
 * Part 6: Query Gemini API for 5 AI-generated samples
 */
async function generateGeminiSamples() {
  console.log('\n--- Part 6: Generating Gemini AI Samples ---');

  try {
    // Read the assignment.txt from converted folder
    const assignmentPath = path.join(CONFIG.localConvertedDir, 'assignment.txt');
    const assignmentContent = await fs.readFile(assignmentPath, 'utf-8');

    console.log('Assignment loaded, querying Gemini API for 5 samples...');

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `You are an AI assistant. A student has received the following assignment:

${assignmentContent}

Generate 5 complete, full-length student responses to this assignment as if different students used you to complete it. Each response should be realistic and varied. Separate each response with a line of "---SAMPLE_BREAK---".

Generate exactly 5 different responses now:`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Ensure output directory exists
    await fs.mkdir(CONFIG.localAISamplesDir, { recursive: true });

    // Save the generated samples
    const outputPath = path.join(CONFIG.localAISamplesDir, CONFIG.geminiOutputFile);
    await fs.writeFile(outputPath, responseText, 'utf-8');

    console.log(`✓ Generated 5 Gemini samples and saved to ${outputPath}`);
    console.log(`  File size: ${responseText.length} characters`);

    // Upload to S3
    await uploadFileToS3(outputPath, `aisamples/${CONFIG.geminiOutputFile}`);
    console.log(`✓ Uploaded to S3: aisamples/${CONFIG.geminiOutputFile}`);

    return responseText;

  } catch (error) {
    console.error('Error generating Gemini samples:', error.message);
    throw error;
  }
}

/**
 * Part 7: Train SageMaker model on Gemini samples
 */
async function trainSageMakerModel() {
  console.log('\n--- Part 7: Training SageMaker Model ---');

  try {
    // Ensure the Gemini samples file exists in S3
    const s3SamplesPath = `aisamples/${CONFIG.geminiOutputFile}`;

    console.log(`Training on samples from S3: s3://${CONFIG.bucketName}/${s3SamplesPath}`);

    // Create SageMaker training job
    const trainingJobCommand = new CreateTrainingJobCommand({
      TrainingJobName: CONFIG.trainingJobName,
      RoleArn: CONFIG.sageMakerRole,
      AlgorithmSpecification: {
        // 🔴 REQUIRED: This must match CONFIG.trainingContainerUri
        TrainingImage: CONFIG.trainingContainerUri,
        TrainingInputMode: 'File'
      },
      InputDataConfig: [
        {
          ChannelName: 'training',
          DataSource: {
            S3DataSource: {
              S3DataType: 'S3Prefix',
              S3Uri: `s3://${CONFIG.bucketName}/aisamples/`,
              S3DataDistributionType: 'FullyReplicated'
            }
          }
        }
      ],
      OutputDataConfig: {
        S3OutputPath: `s3://${CONFIG.bucketName}/sagemaker-output/`
      },
      ResourceConfig: {
        InstanceType: CONFIG.sageMakerInstance,
        InstanceCount: 1,
        VolumeSizeInGB: 30
      },
      StoppingCondition: {
        MaxRuntimeInSeconds: 3600
      },
      HyperParameters: {
        epochs: '10',
        batch_size: '32',
        learning_rate: '0.001'
      }
    });

    const trainingResponse = await sageMakerClient.send(trainingJobCommand);
    console.log(`✓ Training job created: ${CONFIG.trainingJobName}`);
    console.log(`  Job ARN: ${trainingResponse.TrainingJobArn}`);

    // Poll for training completion
    await waitForTrainingCompletion(CONFIG.trainingJobName);

    console.log('✓ Model training completed successfully');

    return CONFIG.trainingJobName;

  } catch (error) {
    console.error('Error training SageMaker model:', error.message);
    throw error;
  }
}

/**
 * Wait for SageMaker training job to complete
 */
async function waitForTrainingCompletion(trainingJobName, maxWaitTime = 3600000) {
  const startTime = Date.now();
  const pollInterval = 30000; // Poll every 30 seconds

  while (Date.now() - startTime < maxWaitTime) {
    const describeCommand = new DescribeTrainingJobCommand({
      TrainingJobName: trainingJobName
    });

    const response = await sageMakerClient.send(describeCommand);
    const status = response.TrainingJobStatus;

    console.log(`  Training status: ${status} (${new Date().toLocaleTimeString()})`);

    if (status === 'Completed') {
      return true;
    } else if (status === 'Failed' || status === 'Stopped') {
      throw new Error(`Training job ${status}: ${response.FailureReason}`);
    }

    await new Promise(resolve => setTimeout(resolve, pollInterval));
  }

  throw new Error('Training job timeout exceeded');
}

/**
 * Part 8: Query SageMaker for inference on each assignment
 */
async function runSageMakerInference(trainingJobName) {
  console.log('\n--- Part 8: Running SageMaker Inference ---');

  try {
    // List all converted assignment files (excluding assignment.txt)
    const files = await fs.readdir(CONFIG.localConvertedDir);
    const assignmentFiles = files.filter(
      f => f.endsWith('.txt') && f !== 'assignment.txt' && !f.startsWith('_')
    );

    console.log(`Found ${assignmentFiles.length} student assignments for analysis`);

    const inferenceResults = [];

    for (const assignmentFile of assignmentFiles) {
      try {
        console.log(`Analyzing: ${assignmentFile}...`);

        // Read the assignment content
        const assignmentPath = path.join(CONFIG.localConvertedDir, assignmentFile);
        const assignmentContent = await fs.readFile(assignmentPath, 'utf-8');

        // Create inference prompt
        const prompt = createInferencePrompt(assignmentContent);

        // Call SageMaker endpoint for inference
        // NOTE: This assumes you have a deployed SageMaker endpoint
        const inferenceResult = await callSageMakerEndpoint(prompt);

        // Parse the JSON response
        let parsedResult;
        try {
          parsedResult = JSON.parse(inferenceResult);
        } catch (parseError) {
          console.error(`Failed to parse JSON for ${assignmentFile}: ${parseError.message}`);
          parsedResult = {
            studentId: assignmentFile.replace('.txt', ''),
            error: 'JSON parse failed',
            rawResponse: inferenceResult
          };
        }

        inferenceResults.push({
          studentId: assignmentFile.replace('.txt', ''),
          filePath: assignmentFile,
          result: parsedResult
        });

        console.log(`✓ Analyzed: ${assignmentFile}`);

      } catch (error) {
        console.error(`Error analyzing ${assignmentFile}:`, error.message);
        inferenceResults.push({
          studentId: assignmentFile.replace('.txt', ''),
          filePath: assignmentFile,
          error: error.message
        });
        continue;
      }
    }

    console.log(`\n✓ Inference complete: ${inferenceResults.length} assignments analyzed`);

    return inferenceResults;

  } catch (error) {
    console.error('Error running SageMaker inference:', error.message);
    throw error;
  }
}

/**
 * Create inference prompt for SageMaker
 */
function createInferencePrompt(assignmentContent) {
  return JSON.stringify({
    task: 'analyze_assignment',
    content: assignmentContent,
    analysis_fields: {
      aiDetectionScore: 'float between 0 and 1 where 0 is human and 1 is AI',
      contentQuality: 'score from 1 to 10',
      originalityScore: 'score from 1 to 10',
      suspiciousPatterns: 'array of strings describing suspicious patterns found',
      verdict: 'string either "HUMAN" or "AI"',
      confidence: 'float between 0 and 1'
    },
    format: 'Return ONLY valid JSON in this exact structure: {"aiDetectionScore": number, "contentQuality": number, "originalityScore": number, "suspiciousPatterns": [strings], "verdict": "HUMAN|AI", "confidence": number}'
  });
}

/**
 * Call SageMaker endpoint for inference
 * NOTE: This is a placeholder - requires deployed SageMaker endpoint
 */
async function callSageMakerEndpoint(prompt) {
  // This would typically use SageMakerRuntime client
  // For now, returning a mock response structure
  // Replace with actual endpoint call based on your setup

  const { SageMakerRuntimeClient, InvokeEndpointCommand } = require('@aws-sdk/client-sagemaker-runtime');
  const smRuntimeClient = new SageMakerRuntimeClient({ region: 'us-east-1' });

  try {
    const command = new InvokeEndpointCommand({
      // 🔴 REQUIRED: Must match CONFIG.sageMakerEndpointName
      EndpointName: CONFIG.sageMakerEndpointName,
      ContentType: 'application/json',
      Body: prompt
    });

    const response = await smRuntimeClient.send(command);
    const result = new TextDecoder().decode(response.Body);

    return result;

  } catch (error) {
    console.error('Error calling SageMaker endpoint:', error.message);
    throw error;
  }
}

/**
 * Helper: Upload file to S3
 */
async function uploadFileToS3(localFilePath, s3Key) {
  try {
    const fileContent = await fs.readFile(localFilePath);

    const uploadCommand = new PutObjectCommand({
      Bucket: CONFIG.bucketName,
      Key: s3Key,
      Body: fileContent
    });

    await s3Client.send(uploadCommand);

  } catch (error) {
    console.error(`Error uploading to S3: ${error.message}`);
    throw error;
  }
}

/**
 * Main execution function for Parts 6, 7, 8
 */
async function main() {
  try {
    console.log('=== Aithentic Parts 6-7-8 Processing Started ===');
    console.log(`Timestamp: ${new Date().toISOString()}`);

    // Part 6: Generate Gemini samples
    await generateGeminiSamples();

    // Part 7: Train SageMaker model
    const trainingJobName = await trainSageMakerModel();

    // Part 8: Run inference on all assignments
    const inferenceResults = await runSageMakerInference(trainingJobName);

    console.log('\n=== Parts 6-7-8 Completed Successfully ===');

    return inferenceResults;

  } catch (error) {
    console.error('Error in main execution:', error);
    throw error;
  }
}

/**
 * Error handling wrapper
 */
async function run() {
  try {
    const results = await main();
    console.log('\n✓ Script execution completed successfully');
    console.log(`Total assignments analyzed: ${results.length}`);
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Script execution failed:', error);
    process.exit(1);
  }
}

// Execute the script
run();

// Export functions for testing or modular use
module.exports = {
  generateGeminiSamples,
  trainSageMakerModel,
  runSageMakerInference,
  CONFIG
};