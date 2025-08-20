#!/bin/bash

# DevContainer setup script for Camunda Util
set -e

echo "🚀 Setting up Camunda Util development environment..."

# Update system packages
echo "📦 Updating system packages..."
sudo apt-get update -y
sudo apt-get upgrade -y

# Install additional development tools
echo "🛠️ Installing development tools..."
sudo apt-get install -y \
    curl \
    wget \
    git \
    vim \
    nano \
    htop \
    tree \
    jq \
    zip \
    unzip \
    ca-certificates \
    gnupg \
    lsb-release

# Install Docker if not present
if ! command -v docker &> /dev/null; then
    echo "🐳 Installing Docker..."
    curl -fsSL https://download.docker.com/linux/debian/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/debian $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
fi

# Install Node Version Manager (nvm) for better Node.js management
if [ ! -d "$HOME/.nvm" ]; then
    echo "📦 Installing Node Version Manager..."
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    nvm install 20
    nvm use 20
    nvm alias default 20
fi

# Install global npm packages
echo "📦 Installing global npm packages..."
npm install -g \
    typescript \
    ts-node \
    nodemon \
    npm-check-updates \
    prettier \
    eslint \
    jest \
    @types/node

# Set up Git configuration if not set
if [ -z "$(git config --global user.name)" ]; then
    echo "⚙️ Please set your Git username:"
    read -p "Enter your name: " git_name
    git config --global user.name "$git_name"
fi

if [ -z "$(git config --global user.email)" ]; then
    echo "⚙️ Please set your Git email:"
    read -p "Enter your email: " git_email
    git config --global user.email "$git_email"
fi

# Configure Git settings for development
git config --global init.defaultBranch main
git config --global pull.rebase false
git config --global push.autoSetupRemote true

# Install project dependencies
if [ -f "package.json" ]; then
    echo "📦 Installing project dependencies..."
    npm install
    
    echo "🏗️ Building the project..."
    npm run build
fi

# Create useful aliases
echo "⚙️ Setting up shell aliases..."
cat >> ~/.bashrc << 'EOF'

# Camunda Util Development Aliases
alias cu='node dist/cli.js'
alias cus='node dist/cli.js stats'
alias cui='node dist/cli.js incidents'
alias cuo='node dist/cli.js overview'
alias cuc='node dist/cli.js config'

# Development shortcuts
alias dev='npm run dev'
alias build='npm run build'
alias test='npm test'
alias lint='npm run lint'
alias typecheck='npm run typecheck'
alias format='npm run format'

# Docker Compose shortcuts for Camunda
alias dcup='docker-compose -f .devcontainer/docker-compose.yml up -d'
alias dcdown='docker-compose -f .devcontainer/docker-compose.yml down'
alias dclogs='docker-compose -f .devcontainer/docker-compose.yml logs -f'
alias dcstatus='curl -s http://localhost:8080/engine-rest/version | jq .'

EOF

# Set environment variables
cat >> ~/.bashrc << 'EOF'

# Camunda development environment
export CAMUNDA_URL=http://localhost:8080/engine-rest
export CAMUNDA_AUTH_TYPE=none
export NODE_ENV=development

EOF

# Create a welcome script
cat > ~/welcome.sh << 'EOF'
#!/bin/bash
echo "🚀 Welcome to Camunda Util Development Environment!"
echo ""
echo "📋 Quick Commands:"
echo "  cu        - Run camunda-util CLI"
echo "  cus       - Show process statistics"
echo "  cui       - Show incidents"
echo "  cuo       - Show overview"
echo "  cuc       - Manage configuration"
echo ""
echo "🛠️ Development Commands:"
echo "  dev       - Start development mode"
echo "  build     - Build the project"
echo "  test      - Run tests"
echo "  lint      - Lint code"
echo "  format    - Format code"
echo ""
echo "🐳 Docker Commands:"
echo "  dcup      - Start Camunda services"
echo "  dcdown    - Stop services"
echo "  dclogs    - View logs"
echo "  dcstatus  - Check Camunda status"
echo ""
EOF
chmod +x ~/welcome.sh

# Run welcome script on shell startup
echo "~/welcome.sh" >> ~/.bashrc

echo "✅ Development environment setup complete!"
echo "🔄 Please reload your shell or run 'source ~/.bashrc' to activate aliases"