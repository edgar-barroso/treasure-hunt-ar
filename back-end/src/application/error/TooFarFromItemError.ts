import { HttpException, HttpStatus } from '@nestjs/common';

export class TooFarFromItemError extends HttpException {
  constructor(distance: number, maxDistance: number) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message: `Você está muito longe do item para coletá-lo. Distância atual: ${distance.toFixed(0)}m. Máximo permitido: ${maxDistance}m`,
        error: 'TooFarFromItem',
        details: {
          currentDistance: Math.round(distance),
          maxDistance,
          unit: 'meters',
        },
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
