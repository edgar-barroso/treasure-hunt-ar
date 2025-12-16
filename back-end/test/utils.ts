import { EmailService } from '@/application/service/EmailService';
import { CreateItemProps } from '@/domain/entity/Item';
import { CreateUserProps, User } from '@/domain/entity/User';
import { prisma } from '@/lib/prisma';
import { faker } from '@faker-js/faker';

export const dummyUserProps = (
  input: {
    name?: string;
    email?: string;
    password?: string;
  } = {},
): CreateUserProps => {
  const { name, email, password } = input;
  return {
    name: name || faker.person.fullName(),
    email: email || faker.internet.email(),
    password:
      password ||
      faker.internet.password({
        length: 20,
        memorable: true,
        pattern: /^[a-zA-Z0-9]+$/,
      }),
  };
};

export const dummyItemProps = (
  input: {
    name?: string;
    description?: string;
    latitude?: number;
    longitude?: number;
  } = {},
): CreateItemProps => {
  const { name, description, latitude, longitude } = input;
  return {
    name: name || faker.commerce.productName(),
    description: description || faker.commerce.productDescription(),
    latitude: latitude ?? faker.location.latitude(),
    longitude: longitude ?? faker.location.longitude(),
  };
};

export class FakeEmailService implements EmailService {
  async forgetPassword(params: {
    email: string;
    token: string;
  }): Promise<void> {
    // do nothing
  }
}

export const clearDataBase = async () => {
  await prisma.$connect();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
};
