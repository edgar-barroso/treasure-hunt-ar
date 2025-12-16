import { Email } from '../valueObject/Email';
import { Name } from '../valueObject/Name';
import { Password } from '../valueObject/Password';
import { Role } from '../valueObject/Role';
import { UniqueEntityId } from '../valueObject/UniqueEntityId';

export interface CreateUserProps {
  name: string;
  email: string;
  id?: string;
  password: string;
  photoUrl?: string;
  createdAt?: Date;
  isPasswordHash?: boolean;
  inventory?: string[];
  resetPasswordToken?: string;
  role?: Role;
}

export class User {
  private readonly id: UniqueEntityId;
  private resetPasswordToken?: string;
  private name: Name;
  private email: Email;
  private password: Password;
  private photoUrl?: string;
  private readonly createdAt: Date;
  private inventory: string[];
  private role: Role;

  private constructor(
    name: string,
    email: string,
    password: Password,
    createdAt: Date = new Date(),
    id?: string,
    inventory: string[] = [],
    resetPasswordToken?: string,
    role?: Role,
    photoUrl?: string,
  ) {
    this.id = new UniqueEntityId(id);
    this.name = new Name(name);
    this.email = new Email(email);
    this.password = password;
    this.photoUrl = photoUrl;
    this.createdAt = createdAt;
    this.inventory = inventory;
    this.resetPasswordToken = resetPasswordToken;
    this.role = role || 'USER';
  }

  public static create(props: CreateUserProps): User {
    return new User(
      props.name,
      props.email,
      new Password(props.password, props.isPasswordHash),
      props.createdAt,
      props.id,
      props.inventory,
      props.resetPasswordToken,
      props.role,
      props.photoUrl,
    );
  }

  public getId(): string {
    return this.id.getValue();
  }

  public getName(): string {
    return this.name.getValue();
  }

  public getEmail(): string {
    return this.email.getValue();
  }

  public getPassword(): Password {
    return this.password;
  }

  public getCreatedAt(): Date {
    return this.createdAt;
  }

  public setName(name: string): void {
    this.name = new Name(name);
  }

  public setEmail(email: string): void {
    this.email = new Email(email);
  }

  public setPassword(password: string, isHashed: boolean = false): void {
    this.password = new Password(password, isHashed);
  }

  public getInventory(): string[] {
    return [...this.inventory];
  }

  public addItemToInventory(itemId: string): void {
    if (!this.inventory.includes(itemId)) {
      this.inventory.push(itemId);
    }
  }

  public removeItemFromInventory(itemId: string): void {
    this.inventory = this.inventory.filter((id) => id !== itemId);
  }

  public hasItemInInventory(itemId: string): boolean {
    return this.inventory.includes(itemId);
  }

  public getInventoryCount(): number {
    return this.inventory.length;
  }

  public clearInventory(): void {
    this.inventory = [];
  }

  public setResetPasswordToken(token?: string) {
    this.resetPasswordToken = token;
  }

  public getResetPasswordToken(): string | undefined {
    return this.resetPasswordToken;
  }

  public getPhotoUrl(): string | undefined {
    return this.photoUrl;
  }

  public setPhotoUrl(photoUrl: string | undefined): void {
    this.photoUrl = photoUrl;
  }

  public getRole(): Role {
    return this.role;
  }
}
