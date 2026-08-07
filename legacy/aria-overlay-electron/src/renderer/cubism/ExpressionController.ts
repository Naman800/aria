export class ExpressionController {
  private currentExpression: string = 'default';

  public setExpression(expressionId: string): void {
    this.currentExpression = expressionId;
    console.log(`[ExpressionController] Set active expression: ${expressionId}`);
  }

  public getExpression(): string {
    return this.currentExpression;
  }
}
