# Android command-line tools and platform-tools are published as Linux x86_64 binaries,
# so keep the Sandcastle image on amd64 even when built from Apple Silicon hosts.
ARG SANDCASTLE_IMAGE_PLATFORM=linux/amd64
FROM --platform=${SANDCASTLE_IMAGE_PLATFORM} node:22-bookworm

# Install system dependencies
RUN apt-get update && apt-get install -y \
  ca-certificates \
  curl \
  git \
  gnupg \
  jq \
  ripgrep \
  unzip \
  wget \
  && rm -rf /var/lib/apt/lists/*

# Install Java 21 for Android Gradle/Robolectric validation and Java 17 for
# Gradle/Android plugin toolchains that still request a 17 compiler.
RUN mkdir -p /etc/apt/keyrings \
  && wget -qO - https://packages.adoptium.net/artifactory/api/gpg/key/public \
    | gpg --dearmor -o /etc/apt/keyrings/adoptium.gpg \
  && echo "deb [signed-by=/etc/apt/keyrings/adoptium.gpg] https://packages.adoptium.net/artifactory/deb bookworm main" \
    > /etc/apt/sources.list.d/adoptium.list \
  && apt-get update \
  && apt-get install -y temurin-17-jdk temurin-21-jdk \
  && mkdir -p /opt/java \
  && ln -s /usr/lib/jvm/temurin-21-jdk-* /opt/java/openjdk \
  && rm -rf /var/lib/apt/lists/*

ENV JAVA_HOME=/opt/java/openjdk
ENV ANDROID_HOME=/opt/android-sdk
ENV ANDROID_SDK_ROOT=/opt/android-sdk
ENV GRADLE_OPTS=-Dorg.gradle.vfs.watch=false
ENV MAESTRO_CLI_NO_ANALYTICS=1
ENV MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED=true
ENV PATH=${JAVA_HOME}/bin:${ANDROID_SDK_ROOT}/cmdline-tools/latest/bin:${ANDROID_SDK_ROOT}/platform-tools:${PATH}

# Install Android command-line tools and SDK packages needed by this Expo/RN app.
ARG ANDROID_CMDLINE_TOOLS_VERSION=13114758
RUN mkdir -p ${ANDROID_SDK_ROOT}/cmdline-tools \
  && curl -fsSL -o /tmp/android-commandlinetools.zip \
    https://dl.google.com/android/repository/commandlinetools-linux-${ANDROID_CMDLINE_TOOLS_VERSION}_latest.zip \
  && unzip -q /tmp/android-commandlinetools.zip -d /tmp/android-commandlinetools \
  && mv /tmp/android-commandlinetools/cmdline-tools ${ANDROID_SDK_ROOT}/cmdline-tools/latest \
  && rm -rf /tmp/android-commandlinetools /tmp/android-commandlinetools.zip \
  && yes | sdkmanager --licenses >/dev/null \
  && sdkmanager \
    "platform-tools" \
    "platforms;android-35" \
    "platforms;android-36" \
    "build-tools;36.0.0" \
    "ndk;27.1.12297006" \
    "cmake;3.22.1"

# Install GitHub CLI
RUN curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
  | dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg \
  && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
  | tee /etc/apt/sources.list.d/github-cli.list > /dev/null \
  && apt-get update && apt-get install -y gh \
  && rm -rf /var/lib/apt/lists/*

# Build-args for UID/GID alignment: sandcastle docker build-image
# defaults these to the host user's UID/GID so image-built files
# and bind-mounted files share an owner without runtime chown.
ARG AGENT_UID=1000
ARG AGENT_GID=1000

# Rename the base image's "node" user to "agent" and align UID/GID.
RUN groupmod -o -g $AGENT_GID node && usermod -o -u $AGENT_UID -g $AGENT_GID -d /home/agent -m -l agent node

# Let sandbox agents write Android SDK metadata/caches if Gradle needs them, while
# keeping required SDK/NDK packages preinstalled so validation should not mutate SDK state.
RUN chown -R $AGENT_UID:$AGENT_GID ${ANDROID_SDK_ROOT}

# Install pi coding agent (run as root before USER agent)
RUN npm install -g @earendil-works/pi-coding-agent

USER ${AGENT_UID}:${AGENT_GID}

ENV ANDROID_USER_HOME=/home/agent/.android

# Install Maestro CLI so agents can run native smoke commands when an adb device is exposed.
RUN curl -Ls "https://get.maestro.mobile.dev" | bash
ENV PATH=/home/agent/.maestro/bin:${PATH}

WORKDIR /home/agent

# In worktree sandbox mode, Sandcastle bind-mounts the git worktree at /home/agent/workspace
# and overrides the working directory to /home/agent/workspace at container start.
# Structure your Dockerfile so that /home/agent/workspace can serve as the project root.
ENTRYPOINT ["sleep", "infinity"]
