/** Erro de regra de negócio: vira resposta HTTP com este código e esta mensagem. */
class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);

    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export default AppError;
