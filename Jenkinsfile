pipeline {
    tools {
    nodejs 'NodeJS-20'
    }

    agent any
    
    environment {
        DOCKER_IMAGE_HOST = "main_app:latest"
        DOCKER_IMAGE_REMOTE = "evetan:latest"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install') {
            steps {
                sh 'npm install'
            }
        }

     stage('Build & Containerize') {
    steps {
        // Build the Host app
        sh "docker build --build-arg APP_NAME=main_app -t ${DOCKER_IMAGE_HOST} ."
        
        // Build the Remote app
        sh "docker build --build-arg APP_NAME=evetan -t ${DOCKER_IMAGE_REMOTE} ."
    }
}

        stage('Deploy') {
            steps {
                // Remove old containers if they exist
                sh 'docker rm -f host-container remote-container || true'
                
                // Run new containers
                sh "docker run -d --name host-container -p 4200:80 ${DOCKER_IMAGE_HOST}"
                sh "docker run -d --name remote-container -p 4201:80 ${DOCKER_IMAGE_REMOTE}"
            }
        }
    }
}