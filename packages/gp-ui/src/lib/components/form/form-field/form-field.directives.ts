import { Directive } from '@angular/core';

@Directive({
  selector: '[gpPrefix]',
})
export class GpPrefixDirective {}

@Directive({
  selector: '[gpSuffix]',
})
export class GpSuffixDirective {}

@Directive({
  selector: '[gpHelper]',
})
export class GpHelperDirective {}

@Directive({
  selector: '[gpError]',
})
export class GpErrorDirective {}
