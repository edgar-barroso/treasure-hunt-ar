import { Description } from '../valueObject/Description';
import { Name } from '../valueObject/Name';
import { UniqueEntityId } from '../valueObject/UniqueEntityId';
import { Coordinates } from '../valueObject/Coordinates';

export interface CreateItemProps {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
  collectedAt?: Date;
  collectedBy?: string;
}

export class Item {
  private id: UniqueEntityId;
  private name: Name;
  private description: Description;
  private coordinates: Coordinates;
  private createdAt: Date;
  private updatedAt: Date;
  private collectedAt?: Date;
  private collectedBy?: UniqueEntityId;

  constructor(
    name: string,
    description: string,
    latitude: number,
    longitude: number,
    createdAt: Date = new Date(),
    id?: string,
    updatedAt: Date = new Date(),
    collectedAt?: Date,
    collectedBy?: string,
  ) {
    this.id = new UniqueEntityId(id);
    this.name = new Name(name);
    this.description = new Description(description);
    this.coordinates = new Coordinates(latitude, longitude);
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.collectedAt = collectedAt;
    this.collectedBy = collectedBy
      ? new UniqueEntityId(collectedBy)
      : undefined;
  }
  static create(props: CreateItemProps): Item {
    return new Item(
      props.name,
      props.description,
      props.latitude,
      props.longitude,
      props.createdAt,
      props.id,
      props.updatedAt,
      props.collectedAt,
      props.collectedBy,
    );
  }
  getId(): string {
    return this.id.getValue();
  }
  getCreatedAt(): Date {
    return this.createdAt;
  }
  getUpdatedAt(): Date {
    return this.updatedAt;
  }
  getName(): String {
    return this.name.getValue();
  }
  getDescription(): String {
    return this.description.getValue();
  }

  getCoordinates(): Coordinates {
    return this.coordinates;
  }

  getLatitude(): number {
    return this.coordinates.getLatitude();
  }

  getLongitude(): number {
    return this.coordinates.getLongitude();
  }

  setName(name: string): void {
    this.name = new Name(name);
    this.updatedAt = new Date();
  }

  setDescription(description: string): void {
    this.description = new Description(description);
    this.updatedAt = new Date();
  }

  setCoordinates(latitude: number, longitude: number): void {
    this.coordinates = new Coordinates(latitude, longitude);
    this.updatedAt = new Date();
  }

  getCollectedAt(): Date | undefined {
    return this.collectedAt;
  }

  getCollectedBy(): string | undefined {
    return this.collectedBy?.getValue();
  }

  isCollected(): boolean {
    return this.collectedAt !== undefined;
  }

  collect(userId: string): void {
    if (this.isCollected()) {
      throw new Error('Item has already been collected');
    }
    this.collectedAt = new Date();
    this.collectedBy = new UniqueEntityId(userId);
    this.updatedAt = new Date();
  }

  getCollectedById(): string | undefined {
    return this.collectedBy?.getValue();
  }
}
