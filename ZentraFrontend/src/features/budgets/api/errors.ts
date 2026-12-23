export class InsufficientFundsError extends Error {
  constructor() {
    super('Fondos insuficientes en la categoría de origen.')
    this.name = 'InsufficientFundsError'
  }
}
