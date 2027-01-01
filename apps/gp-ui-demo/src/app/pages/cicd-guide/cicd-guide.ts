import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { GpButton, GpTag } from 'gp-ui';
import { DocCode } from '../../shared/doc-code';

type CiPlatform = 'azure' | 'jenkins' | 'teamcity';

@Component({
  selector: 'app-cicd-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GpButton, GpTag, DocCode],
  template: `
    <div class="doc-page">
      <header class="doc-hero">
        <div class="doc-hero__badges">
          <gp-tag value="Enterprise CI/CD" severity="primary" />
          <gp-tag value="v1.3.0" severity="success" />
          <gp-tag value="Node 24 · Vitest · SSR" severity="info" />
        </div>
        <h1>CI/CD Integration Guide</h1>
        <p>
          Drop-in pipeline templates for integrating <code>@generatedpixel/gp-ui</code>, <code>gp-css</code>, and
          <code>@generatedpixel/gp-ui/testing</code> harnesses into <strong>Azure Pipelines</strong>,
          <strong>Jenkins</strong>, and <strong>TeamCity</strong>.
        </p>
      </header>

      <div style="display: flex; gap: 0.5rem; margin-bottom: 1.25rem; flex-wrap: wrap;">
        <gp-button
          label="Azure Pipelines (YAML)"
          [severity]="activePlatform() === 'azure' ? 'primary' : 'secondary'"
          [outlined]="activePlatform() !== 'azure'"
          (onClickEvent)="activePlatform.set('azure')"
        />
        <gp-button
          label="Jenkins (Jenkinsfile)"
          [severity]="activePlatform() === 'jenkins' ? 'primary' : 'secondary'"
          [outlined]="activePlatform() !== 'jenkins'"
          (onClickEvent)="activePlatform.set('jenkins')"
        />
        <gp-button
          label="TeamCity (Kotlin DSL)"
          [severity]="activePlatform() === 'teamcity' ? 'primary' : 'secondary'"
          [outlined]="activePlatform() !== 'teamcity'"
          (onClickEvent)="activePlatform.set('teamcity')"
        />
      </div>

      <h3 style="margin: 0 0 0.5rem;">{{ activeFilename() }}</h3>
      <doc-code [code]="activeSnippet()" [language]="activeLanguage()" />

      <section style="margin-top: 1.5rem;">
        <h2>Private Registry / Mirroring (.npmrc)</h2>
        <doc-code [code]="npmrcSnippet" language="ini" />
      </section>
    </div>
  `
})
export class CiCdGuidePage {
  protected readonly activePlatform = signal<CiPlatform>('azure');

  protected readonly activeFilename = computed(() => {
    switch (this.activePlatform()) {
      case 'jenkins':
        return 'Jenkinsfile';
      case 'teamcity':
        return '.teamcity/settings.kts';
      default:
        return 'azure-pipelines.yml';
    }
  });

  protected readonly activeLanguage = computed(() => {
    switch (this.activePlatform()) {
      case 'jenkins':
        return 'groovy';
      case 'teamcity':
        return 'kotlin';
      default:
        return 'yaml';
    }
  });

  protected readonly activeSnippet = computed(() => {
    switch (this.activePlatform()) {
      case 'jenkins':
        return `pipeline {
  agent { docker { image 'node:24-alpine' } }
  environment { CI = 'true' }
  stages {
    stage('Install') { steps { sh 'npm ci --prefer-offline' } }
    stage('Lint & gp-css') {
      steps {
        sh 'npm run lint'
        sh 'npx gp-css build --minify'
      }
    }
    stage('Test') {
      steps { sh 'npx ng test --watch=false --reporters=default --reporters=junit --outputFile=test-results/junit.xml' }
      post { always { junit 'test-results/junit.xml' } }
    }
    stage('Build') { steps { sh 'npx ng build --configuration production' } }
  }
}`;
      case 'teamcity':
        return `object GpUiAppBuild : BuildType({
    name = "Build & Test Angular App (gp-ui 1.3.0)"
    artifactRules = "dist/** => web-dist.zip"
    steps {
        script { name = "Install"; scriptContent = "npm ci --prefer-offline" }
        script { name = "Lint & gp-css"; scriptContent = "npm run lint && npx gp-css build --minify" }
        script { name = "Test"; scriptContent = "npx ng test --watch=false --reporters=default --reporters=junit --outputFile=test-results/junit.xml" }
        script { name = "Build"; scriptContent = "npx ng build --configuration production" }
    }
    features {
        xmlReport {
            reportType = XmlReport.XmlReportType.JUNIT
            rules = "+:test-results/junit.xml"
        }
    }
})`;
      default:
        return `trigger: [main]
pool: { vmImage: ubuntu-latest }
steps:
  - task: NodeTool@0
    inputs: { versionSpec: '24.x' }
  - script: npm ci
    displayName: Install dependencies
  - script: npm run lint && npx gp-css build --minify
    displayName: Lint & compile gp-css
  - script: npx ng test --watch=false --reporters=default --reporters=junit --outputFile=test-results/junit.xml
    displayName: Run Vitest & gp-ui harnesses
  - task: PublishTestResults@2
    condition: succeededOrFailed()
    inputs: { testResultsFormat: 'JUnit', testResultsFiles: 'test-results/junit.xml' }
  - script: npx ng build --configuration production
    displayName: Production Angular build`;
    }
  });

  protected readonly npmrcSnippet = `@generatedpixel:registry=https://registry.npmjs.org/
# Or point to your internal Azure Artifacts / Nexus / Artifactory mirror:
# @generatedpixel:registry=https://pkgs.dev.azure.com/<org>/_packaging/<feed>/npm/registry/
# always-auth=true`;
}
