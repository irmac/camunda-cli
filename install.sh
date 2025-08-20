#!/bin/bash

# Camunda Util Installation Script
# Automatically detects platform and installs the appropriate version

set -e

GITHUB_REPO="your-username/camunda-util"
INSTALL_DIR="$HOME/.local/bin"
VERSION="latest"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
}

# Detect platform
detect_platform() {
    local os=$(uname -s | tr '[:upper:]' '[:lower:]')
    local arch=$(uname -m)
    
    case "$os" in
        linux*)
            case "$arch" in
                x86_64) echo "camunda-util-linux" ;;
                *) print_error "Unsupported architecture: $arch"; exit 1 ;;
            esac
            ;;
        darwin*)
            case "$arch" in
                x86_64) echo "camunda-util-macos" ;;
                *) print_error "Unsupported architecture: $arch"; exit 1 ;;
            esac
            ;;
        cygwin*|mingw*|msys*|win*)
            case "$arch" in
                x86_64) echo "camunda-util-win.exe" ;;
                *) print_error "Unsupported architecture: $arch"; exit 1 ;;
            esac
            ;;
        *)
            print_error "Unsupported operating system: $os"
            exit 1
            ;;
    esac
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Download and install
install_binary() {
    local binary_name="$1"
    local download_url="https://github.com/${GITHUB_REPO}/releases/latest/download/${binary_name}"
    local install_path="${INSTALL_DIR}/camunda-util"
    
    print_status "Detected platform: $binary_name"
    
    # Create install directory
    mkdir -p "$INSTALL_DIR"
    
    # Download binary
    print_status "Downloading from: $download_url"
    if command_exists curl; then
        curl -L -o "$install_path" "$download_url"
    elif command_exists wget; then
        wget -O "$install_path" "$download_url"
    else
        print_error "Neither curl nor wget found. Please install one of them."
        exit 1
    fi
    
    # Make executable
    chmod +x "$install_path"
    
    print_success "Installed camunda-util to: $install_path"
}

# Add to PATH if not already there
update_path() {
    local shell_profile=""
    
    # Detect shell and profile file
    case "$SHELL" in
        */bash)
            if [[ "$OSTYPE" == "darwin"* ]]; then
                shell_profile="$HOME/.bash_profile"
            else
                shell_profile="$HOME/.bashrc"
            fi
            ;;
        */zsh)
            shell_profile="$HOME/.zshrc"
            ;;
        */fish)
            shell_profile="$HOME/.config/fish/config.fish"
            ;;
        *)
            shell_profile="$HOME/.profile"
            ;;
    esac
    
    # Check if install directory is in PATH
    if [[ ":$PATH:" != *":$INSTALL_DIR:"* ]]; then
        print_warning "Install directory not in PATH"
        
        if [[ -n "$shell_profile" ]]; then
            print_status "Adding $INSTALL_DIR to PATH in $shell_profile"
            echo "export PATH=\"\$PATH:$INSTALL_DIR\"" >> "$shell_profile"
            print_success "Added to PATH. Please restart your shell or run: source $shell_profile"
        else
            print_warning "Could not determine shell profile. Please manually add $INSTALL_DIR to your PATH"
        fi
    else
        print_success "Install directory already in PATH"
    fi
}

# Main installation process
main() {
    echo "🔧 Camunda Util Installer"
    echo "=========================="
    echo ""
    
    # Check for existing Node.js installation and suggest npm
    if command_exists node && command_exists npm; then
        local node_version=$(node --version)
        print_status "Node.js detected: $node_version"
        print_status "You can also install via npm: npm install -g camunda-util"
        echo ""
        read -p "Continue with binary installation? [y/N] " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_status "Try: npm install -g camunda-util"
            exit 0
        fi
    fi
    
    # Detect platform and install
    local binary_name=$(detect_platform)
    install_binary "$binary_name"
    
    # Update PATH
    update_path
    
    echo ""
    print_success "Installation complete!"
    print_status "Try running: camunda-util --help"
    print_status "Or if PATH not updated: $INSTALL_DIR/camunda-util --help"
    echo ""
    print_status "For more info: https://github.com/${GITHUB_REPO}"
}

# Handle arguments
case "${1:-}" in
    --help|-h)
        echo "Camunda Util Installation Script"
        echo ""
        echo "Usage: $0 [options]"
        echo ""
        echo "Options:"
        echo "  --help, -h     Show this help message"
        echo "  --version VER  Install specific version (default: latest)"
        echo ""
        echo "Examples:"
        echo "  $0                    # Install latest version"
        echo "  $0 --version v1.2.3   # Install specific version"
        echo ""
        exit 0
        ;;
    --version)
        VERSION="$2"
        ;;
esac

# Run installation
main