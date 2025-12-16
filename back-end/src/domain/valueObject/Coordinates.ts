import { ValidationError } from '../error/ValidationError';

export interface CoordinatesProps {
  latitude: number;
  longitude: number;
}

export class Coordinates {
  private readonly latitude: number;
  private readonly longitude: number;

  constructor(latitude: number, longitude: number) {
    this.latitude = this.validateLatitude(latitude);
    this.longitude = this.validateLongitude(longitude);
  }

  private validateLatitude(latitude: number): number {
    if (latitude < -90 || latitude > 90) {
      throw new ValidationError('Latitude must be between -90 and 90');
    }
    return latitude;
  }

  private validateLongitude(longitude: number): number {
    if (longitude < -180 || longitude > 180) {
      throw new ValidationError('Longitude must be between -180 and 180');
    }
    return longitude;
  }

  getLatitude(): number {
    return this.latitude;
  }

  getLongitude(): number {
    return this.longitude;
  }

  toObject(): CoordinatesProps {
    return {
      latitude: this.latitude,
      longitude: this.longitude,
    };
  }

  toString(): string {
    return `${this.latitude}, ${this.longitude}`;
  }
}
