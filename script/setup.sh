#!/bin/bash
# setup.sh - Quick setup script for Aithentic Assignment Processor

sudo yum update -y
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.4/install.sh | bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" # This loads nvm
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"
nvm install --lts
nvm alias default lts/*

set -e

echo "=== Aithentic Assignment Processor - Setup Script ==="
echo ""

# Detect OS
OS_TYPE=$(uname -s)
echo "Detected OS: $OS_TYPE"

# Install poppler-utils based on OS
case "$OS_TYPE" in
  Linux)
    # Try to detect distro
    if [ -f /etc/debian_version ]; then
      echo "Detected Debian/Ubuntu. Installing poppler-utils..."
      sudo apt-get update
      sudo apt-get install -y poppler-utils
    elif [ -f /etc/redhat-release ]; then
      echo "Detected Red Hat/CentOS/Fedora. Installing poppler-utils..."
      sudo yum install -y poppler-utils
    elif [ -f /etc/alpine-release ]; then
      echo "Detected Alpine. Installing poppler-utils..."
      sudo apk add --no-cache poppler-utils
    else
      echo "⚠️  Unknown Linux distro. Please manually install poppler-utils using your package manager."
    fi
    ;;
  Darwin)
    echo "Detected macOS. Installing poppler via Homebrew..."
    if ! command -v brew &> /dev/null; then
      echo "❌ Homebrew not found. Please install Homebrew first: https://brew.sh"
      exit 1
    fi
    brew install poppler
    ;;
  MINGW*|MSYS*|CYGWIN*)
    echo "Detected Windows. Please download and install Poppler for Windows:"
    echo "  https://github.com/oschwartz10612/poppler-windows/releases/"
    echo "Add the bin directory to your PATH environment variable."
    ;;
  *)
    echo "⚠️  Unknown OS. Please manually install poppler-utils for your system."
    ;;
esac

# Install Node.js dependencies
git clone https://github.com
cd aithentic
echo ""
echo "Installing Node.js dependencies..."
if command -v pnpm &> /dev/null; then
  pnpm install
elif command -v npm &> /dev/null; then
  npm install
else
  echo "❌ Neither npm nor pnpm found. Please install Node.js first."
  exit 1
fi

echo ""
echo "✓ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Set up environment variables (see README.md)"
echo "  2. Run: npm start"
echo ""
