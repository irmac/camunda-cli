# Use the official Node.js 20 image as base
FROM mcr.microsoft.com/devcontainers/typescript-node:1-20-bullseye

# Set the working directory
WORKDIR /workspace

# Install additional system packages for development
RUN apt-get update && export DEBIAN_FRONTEND=noninteractive \
    && apt-get -y install --no-install-recommends \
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
        lsb-release \
        software-properties-common \
    && apt-get autoremove -y && apt-get clean -y && rm -rf /var/lib/apt/lists/*

# Install global npm packages for development
RUN npm install -g \
    typescript \
    ts-node \
    nodemon \
    npm-check-updates \
    prettier \
    eslint \
    jest \
    @types/node

# Create a non-root user for development
ARG USERNAME=vscode
ARG USER_UID=1000
ARG USER_GID=$USER_UID

# Configure git for the development user
USER $USERNAME

# Set up shell aliases and environment
RUN echo 'alias ll="ls -alF"' >> ~/.bashrc \
    && echo 'alias la="ls -A"' >> ~/.bashrc \
    && echo 'alias l="ls -CF"' >> ~/.bashrc \
    && echo 'alias ..="cd .."' >> ~/.bashrc \
    && echo 'alias ...="cd ../.."' >> ~/.bashrc \
    && echo 'alias npmr="npm run"' >> ~/.bashrc \
    && echo 'alias npmb="npm run build"' >> ~/.bashrc \
    && echo 'alias npmt="npm test"' >> ~/.bashrc \
    && echo 'alias npmw="npm run dev"' >> ~/.bashrc

# Configure git to use the container's safe directory
RUN git config --global init.defaultBranch main \
    && git config --global pull.rebase false

# Switch back to root for any additional setup
USER root

# Create mount points for development tools
RUN mkdir -p /home/$USERNAME/.vscode-server/extensions \
    && chown -R $USERNAME:$USERNAME /home/$USERNAME/.vscode-server

# Switch back to the development user
USER $USERNAME

# Set the default working directory
WORKDIR /workspace

# Expose common development ports
EXPOSE 3000 8080 8081 9000

# Set the default command
CMD ["/bin/bash"]