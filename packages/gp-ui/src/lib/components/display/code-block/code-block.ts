import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import { GpBase } from '../../../base/gp-base';
import { GpCopyButton } from '../copy-button/copy-button';

@Component({
  selector: 'gp-code-block',
  standalone: true,
  imports: [GpCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-code-block">
      @if (filename() || language() || copyable()) {
        <div class="gp-code-block-header">
          <div class="gp-code-block-meta">
            @if (filename()) {
              <span class="gp-code-block-filename">{{ filename() }}</span>
            }
            @if (language()) {
              <span class="gp-code-block-lang">{{ language() }}</span>
            }
          </div>
          @if (copyable()) {
            <gp-copy-button [value]="code()" label="Copy" size="sm" />
          }
        </div>
      }
      <div class="gp-code-block-body" [style.max-height]="maxHeight() || null">
        @if (showLineNumbers()) {
          <div class="gp-code-block-lines" aria-hidden="true">
            @for (line of lines(); track $index) {
              <span>{{ $index + 1 }}</span>
            }
          </div>
        }
        <pre class="gp-code-block-pre"><code>{{ code() }}</code></pre>
      </div>
    </div>
  `,
  styleUrl: './code-block.scss'
})
export class GpCodeBlock extends GpBase {
  /** Code text to display. */
  public code = input.required<string>();

  /** Optional language badge (e.g. 'typescript', 'html', 'css'). */
  public language = input<string>('');

  /** Optional filename header (e.g. 'app.config.ts'). */
  public filename = input<string>('');

  /** Show line numbers gutter. Default: false. */
  public showLineNumbers = input<boolean>(false);

  /** Show one-click copy button. Default: true. */
  public copyable = input<boolean>(true);

  /** Optional max-height CSS value (e.g. '320px') to enable vertical scrolling. */
  public maxHeight = input<string>('');

  protected lines = computed(() => (this.code() || '').split('\n'));
}
