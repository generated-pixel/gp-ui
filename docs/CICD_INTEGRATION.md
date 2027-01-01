# Enterprise CI/CD Integration Guide (`@generatedpixel/gp-ui` v1.3.0)

This guide covers integrating Angular applications built with the **`@generatedpixel/gp-ui`** ecosystem (`gp-ui`, `gp-ui-theme`, `gp-ui-icons`, `gp-css`, `gp-grid`, `gp-rules`, `gp-analytics`) into enterprise CI/CD platforms: **Azure Pipelines**, **Jenkins**, and **TeamCity**.

---

## Prerequisites & Best Practices

1. **Node.js 24 LTS**: Pin Node `24.x` across all agents so Angular 22.3, Vitest 4, and TypeScript 6 behave identically locally and in CI.
2. **Deterministic Installs**: Always use `npm ci` (never `npm install`) in CI pipelines.
3. **Scoped Private Registry / Mirroring** (optional): If your organization mirrors npm through Azure Artifacts, Nexus, or Artifactory, configure `.npmrc` in the repo root or inject auth via CI secret variables:
   ```ini
   @generatedpixel:registry=https://registry.npmjs.org/
   # Or your internal mirror:
   # @generatedpixel:registry=https://pkgs.dev.azure.com/<org>/_packaging/<feed>/npm/registry/
   # always-auth=true
   ```
4. **Build Order for `gp-css`**: If using the `@generatedpixel/gp-css` CLI instead of the PostCSS/esbuild plugin, run `npx gp-css build --minify` **before** `ng build --configuration production`.
5. **Headless Testing with `@generatedpixel/gp-ui/testing`**: Vitest runs in `jsdom` with zero browser binary required and supports JUnit XML output (`--reporters=default --reporters=junit --outputFile=test-results/junit.xml`) for native CI test dashboards.

---

## 1. Azure Pipelines (`azure-pipelines.yml`)

```yaml
trigger:
  branches:
    include:
      - main
      - release/*

pr:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-latest

variables:
  npm_config_cache: $(Pipeline.Workspace)/.npm

stages:
  - stage: BuildAndTest
    displayName: 'Build, Lint & Test (gp-ui)'
    jobs:
      - job: Verify
        steps:
          - task: NodeTool@0
            displayName: 'Use Node.js 24.x'
            inputs:
              versionSpec: '24.x'

          - task: Cache@2
            displayName: 'Cache npm'
            inputs:
              key: 'npm | "$(Agent.OS)" | package-lock.json'
              restoreKeys: |
                npm | "$(Agent.OS)"
              path: $(npm_config_cache)

          # Optional: authenticate against an Azure Artifacts npm feed
          # - task: npmAuthenticate@0
          #   inputs:
          #     workingFile: '.npmrc'

          - script: npm ci
            displayName: 'Install dependencies'

          - script: npm run lint
            displayName: 'Run ESLint & architectural checks'

          - script: npx gp-css build --minify
            displayName: 'Compile @generatedpixel/gp-css utilities'

          - script: npx ng test --watch=false --reporters=default --reporters=junit --outputFile=test-results/junit.xml
            displayName: 'Run Vitest unit & gp-ui harness tests'

          - task: PublishTestResults@2
            displayName: 'Publish Vitest JUnit results'
            condition: succeededOrFailed()
            inputs:
              testResultsFormat: 'JUnit'
              testResultsFiles: 'test-results/junit.xml'
              failTaskOnFailedTests: true

          - script: npx ng build --configuration production
            displayName: 'Build Angular production bundle'

          - task: PublishPipelineArtifact@1
            displayName: 'Publish dist artifact'
            inputs:
              targetPath: 'dist'
              artifact: 'web-dist'
```

---

## 2. Jenkins (`Jenkinsfile` — Declarative Pipeline)

```groovy
pipeline {
  agent {
    docker {
      image 'node:24-alpine'
      args '-u root:root'
    }
  }

  options {
    timestamps()
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds()
  }

  environment {
    CI = 'true'
    NPM_CONFIG_CACHE = "${WORKSPACE}/.npm"
  }

  stages {
    stage('Install') {
      steps {
        sh 'npm ci --prefer-offline'
      }
    }

    stage('Lint & CSS Build') {
      steps {
        sh 'npm run lint'
        sh 'npx gp-css build --minify'
      }
    }

    stage('Test') {
      steps {
        sh 'npx ng test --watch=false --reporters=default --reporters=junit --outputFile=test-results/junit.xml'
      }
      post {
        always {
          junit allowEmptyResults: false, testResults: 'test-results/junit.xml'
        }
      }
    }

    stage('Build Production') {
      steps {
        sh 'npx ng build --configuration production'
      }
    }
  }

  post {
    success {
      archiveArtifacts artifacts: 'dist/**/*', fingerprint: true
    }
    always {
      cleanWs(deleteDirs: true, notFailBuild: true)
    }
  }
}
```

---

## 3. TeamCity (`.teamcity/settings.kts` — Kotlin DSL)

```kotlin
import jetbrains.buildServer.configs.kotlin.*
import jetbrains.buildServer.configs.kotlin.buildFeatures.xmlReport
import jetbrains.buildServer.configs.kotlin.buildSteps.script

object GpUiAppBuild : BuildType({
    name = "Build & Test Angular App (gp-ui 1.3.0)"
    artifactRules = "dist/** => web-dist.zip"

    params {
        param("env.CI", "true")
        param("env.NPM_CONFIG_CACHE", "%teamcity.build.checkoutDir%/.npm")
    }

    steps {
        script {
            name = "Install dependencies"
            scriptContent = """
                node -v
                npm ci --prefer-offline
            """.trimIndent()
        }
        script {
            name = "Lint & Build gp-css"
            scriptContent = """
                npm run lint
                npx gp-css build --minify
            """.trimIndent()
        }
        script {
            name = "Run Vitest & gp-ui Harnesses"
            scriptContent = """
                npx ng test --watch=false --reporters=default --reporters=junit --outputFile=test-results/junit.xml
            """.trimIndent()
        }
        script {
            name = "Production Angular Build"
            scriptContent = """
                npx ng build --configuration production
            """.trimIndent()
        }
    }

    features {
        xmlReport {
            reportType = XmlReport.XmlReportType.JUNIT
            rules = "+:test-results/junit.xml"
        }
    }
})
```

---

## 4. Angular SSR & Zero-FOUC Verification in CI

When deploying with `@angular/ssr`:
- Ensure `getThemeBootstrapScript()` from `@generatedpixel/gp-ui-theme` is inlined in `<head>` to prevent theme flash on first paint.
- All core `gp-ui` overlay, announcer, and table infrastructure is guarded by `GpPlatformService` (`isBrowser`). Add a quick Node smoke check in CI after building SSR output:
  ```bash
  node -e "import('./dist/app/server/server.mjs').then(() => console.log('SSR bundle verified'))"
  ```

## 5. Monorepo / Library Publishing Order

When mirroring or publishing the full `@generatedpixel` suite internally, always publish foundational packages first:
1. `@generatedpixel/gp-ui-theme`
2. `@generatedpixel/gp-ui-icons`
3. `@generatedpixel/gp-css`
4. `@generatedpixel/gp-ui`
5. `@generatedpixel/gp-grid`
6. `@generatedpixel/gp-rules`
7. `@generatedpixel/gp-analytics`
