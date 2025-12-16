import { User } from "@/domain/entity/User";
import { Prisma, User as UserPrisma } from "@prisma/client";

type UserWithItems = Prisma.UserGetPayload<{
  include: { collectedItems: true };
}>;

export class PrismaUserMapper {
  static toPrisma(user: User):UserPrisma {
    return {
      id: user.getId(),
      name: user.getName(),
      email: user.getEmail(),
      passwordHash: user.getPassword().getValue(),
      photoUrl: user.getPhotoUrl() || null,
      createdAt: user.getCreatedAt(),
      resetPasswordToken: user.getResetPasswordToken() || null,
      role:user.getRole()
    };
  }

  static toDomain(user: UserWithItems): User {
    return User.create({
      id: user.id,
      name: user.name,
      email: user.email,
      password: user.passwordHash,
      photoUrl: user.photoUrl || undefined,
      isPasswordHash: true,
      createdAt: user.createdAt,
      resetPasswordToken: user.resetPasswordToken || undefined,
      inventory: user.collectedItems.map(item => item.id), 
      role:user.role
    })
  }
}