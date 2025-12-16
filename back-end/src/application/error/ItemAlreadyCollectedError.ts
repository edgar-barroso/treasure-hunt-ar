export class ItemAlreadyCollectedError extends Error {
  constructor() {
    super('Item has already been collected');
  }
}