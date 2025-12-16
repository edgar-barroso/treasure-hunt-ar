import { FetchUsers } from '@/application/query/FetchUsers';
import { AuthorizeUser } from '@/application/usecase/User/AuthorizeUser';
import { CreateUser } from '@/application/usecase/User/CreateUser';
import { DeleteUser } from '@/application/usecase/User/DeleteUser';
import { GetUser } from '@/application/usecase/User/GetUser';
import { ValidateResetPasswordToken } from '@/application/usecase/User/ValidateResetPasswordToken';
import { ResetPassword } from '@/application/usecase/User/ResetPassword';
import { CollectItem } from '@/application/usecase/User/CollectItem';
import { Public } from '@/presentation/auth/auth.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Put,
  Query,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PhotoUploadInterceptor } from '@/presentation/interceptors/photo-upload.interceptor';
import { AuthorizeUserDto } from './dto/authorize-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ValidateResetPasswordTokenDto } from './dto/validate-reset-password-token.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { CollectItemDto } from './dto/collect-item.dto';
import { UpdateUser } from '@/application/usecase/User/UpdateUser';
import type { UserRepository } from '@/domain/repository/UserRepository';
import type { UserDAO } from '@/application/dao/UserDAO';
import type { ItemRepository } from '@/domain/repository/ItemRepository';
import type { TransactionManager } from '@/domain/repository/TransactionManager';
import { StorageService } from '@/infra/service/StorageService';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ForgetPassword } from '@/application/usecase/User/ForgetPassword';
import type { EmailService } from '@/application/service/EmailService';
import { ForgetPasswordUserDto } from './dto/forget-password-user.dto';
import { env } from '@/env';
import {
  GetUserSchema,
  UserWithTokenSchema,
  FetchUsersSchema,
  ValidateResetTokenSchema,
  MessageSchema,
  CollectItemSchema,
  UserSchema,
} from '@/presentation/swagger/schemas/user.schema';

@ApiTags('Usuários')
@Controller('user')
export class UserController {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: UserRepository,
    @Inject('USER_DAO')
    private readonly userDAO: UserDAO,
    @Inject('ITEM_REPOSITORY')
    private readonly itemRepository: ItemRepository,
    @Inject('TRANSACTION_MANAGER')
    private readonly transactionManager: TransactionManager,
    private readonly jwtService: JwtService,
    @Inject('EMAIL_SERVICE')
    private readonly emailService: EmailService,
    private readonly storageService: StorageService,
  ) {}

  @Public()
  @Post('/register')
  @UseInterceptors(PhotoUploadInterceptor())
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Registrar novo usuário',
    description:
      'Cria uma nova conta de usuário. Opcionalmente aceita upload de foto de perfil (JPG, PNG, GIF, max 5MB).',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'João Silva' },
        email: { type: 'string', format: 'email', example: 'joao@email.com' },
        password: { type: 'string', example: 'senha123', minLength: 6 },
        photo: {
          type: 'string',
          format: 'binary',
          description: 'Foto de perfil (opcional)',
        },
      },
      required: ['name', 'email', 'password'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Usuário criado com sucesso. Retorna token JWT.',
    type: UserWithTokenSchema,
  })
  @ApiResponse({
    status: 400,
    description:
      'Requisição inválida (email inválido, senha muito curta, etc.)',
  })
  @ApiResponse({ status: 409, description: 'Email já cadastrado' })
  @ApiResponse({ status: 413, description: 'Foto muito grande (máximo 5MB)' })
  async create(
    @Body() createUserDto: CreateUserDto,
    @UploadedFile() photo?: Express.Multer.File,
  ) {
    let photoUrl: string | undefined;

    if (photo) {
      const fileName = await this.storageService.uploadFile(photo, 'users');
      photoUrl = this.storageService.getPublicUrl(fileName);
    }

    const useCase = new CreateUser(this.userRepository);
    const { email, id, role } = await useCase.execute({
      ...createUserDto,
      photoUrl,
    });

    const payload = { sub: id, email, role };
    const accessToken = await this.jwtService.signAsync(payload);

    return { access_token: accessToken };
  }

  @Public()
  @HttpCode(200)
  @Post('/login')
  @ApiOperation({
    summary: 'Fazer login no sistema',
    description:
      'Autentica usuário e retorna token JWT válido por tempo configurado.',
  })
  @ApiResponse({
    status: 200,
    description: 'Login bem-sucedido. Retorna token JWT.',
    type: UserWithTokenSchema,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos (email ou senha não fornecidos)',
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciais inválidas (email ou senha incorretos)',
  })
  async login(@Body() authorizeUserDto: AuthorizeUserDto) {
    const useCase = new AuthorizeUser(this.userRepository);
    const { email, id, role } = await useCase.execute(authorizeUserDto);
    const payload = { sub: id, email, role };
    const accessToken = await this.jwtService.signAsync(payload);

    return { access_token: accessToken };
  }

  @Get('/:page')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Listar todos os usuários (paginado)' })
  @ApiQuery({
    name: 'pageLength',
    required: false,
    type: Number,
    description: 'Quantidade de itens por página',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de usuários recuperada com sucesso',
    type: FetchUsersSchema,
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async findAll(
    @Param('page') page: number,
    @Query('pageLength') pageLength?: number,
  ) {
    const fetchUsers = new FetchUsers(this.userDAO);
    const { users } = await fetchUsers.execute({ page, pageLength });
    return {
      users,
      total: users.length,
      page,
      pageLength: pageLength || env.MAX_PAGE_LENGTH,
    };
  }

  @Get()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Obter informações do usuário atual' })
  @ApiResponse({
    status: 200,
    description: 'Informações do usuário recuperadas com sucesso',
    type: GetUserSchema,
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async findOne(@Request() req) {
    const id = req.user.sub;
    const useCase = new GetUser(this.userRepository, this.itemRepository);
    return useCase.execute({ id });
  }

  @Put()
  @UseInterceptors(PhotoUploadInterceptor())
  @ApiBearerAuth('JWT-auth')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Atualizar informações do usuário atual' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
        photo: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Usuário atualizado com sucesso',
    type: UserSchema,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async update(@Request() req, @UploadedFile() photo?: Express.Multer.File) {
    const id = req.user.sub;
    const { name, email } = req.body;
    const useCase = new UpdateUser(this.userRepository);

    let photoUrl: string | undefined;
    if (photo) {
      const key = await this.storageService.uploadFile(photo, 'users');
      photoUrl = this.storageService.getPublicUrl(key);
    }

    return useCase.execute({ id, name, email, photoUrl });
  }

  @Delete()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Excluir a conta do usuário atual' })
  @ApiResponse({ status: 200, description: 'Usuário excluído com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async remove(@Request() req) {
    const id = req.user.sub;
    const useCase = new DeleteUser(this.userRepository);
    return useCase.execute({ id });
  }

  @Public()
  @Post('/validate-reset-token')
  @ApiOperation({
    summary: 'Validar token de reset de senha',
    description:
      'Verifica se o token de 4 dígitos enviado por email é válido e não expirou.',
  })
  @ApiResponse({
    status: 200,
    description: 'Token válido',
    type: ValidateResetTokenSchema,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos (email ou token incorretos)',
  })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async validateResetToken(
    @Body() validateResetPasswordTokenDto: ValidateResetPasswordTokenDto,
  ) {
    const useCase = new ValidateResetPasswordToken(this.userRepository);
    return useCase.execute(validateResetPasswordTokenDto);
  }

  @Public()
  @Post('/forget-password')
  @ApiOperation({
    summary: 'Iniciar processo de recuperação de senha',
    description:
      'Envia email com token de 4 dígitos para recuperação de senha. Token válido por tempo limitado.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Email de recuperação enviado (ou mensagem genérica se email não existir)',
    type: MessageSchema,
  })
  @ApiResponse({ status: 400, description: 'Email inválido' })
  async forgetPassword(@Body() forgetPasswordUserDto: ForgetPasswordUserDto) {
    const useCase = new ForgetPassword(this.userRepository, this.emailService);
    await useCase.execute(forgetPasswordUserDto);
    return {
      message: 'Se o email existir, um link de recuperação foi enviado.',
    };
  }

  @Public()
  @Post('/reset-password')
  @ApiOperation({
    summary: 'Redefinir senha com token',
    description:
      'Redefine a senha do usuário usando o token de 4 dígitos enviado por email.',
  })
  @ApiResponse({
    status: 200,
    description: 'Senha redefinida com sucesso',
    type: MessageSchema,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos (senha muito curta, token incorreto, etc.)',
  })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    const useCase = new ResetPassword(this.userRepository);
    await useCase.execute(resetPasswordDto);
    return { message: 'Senha redefinida com sucesso' };
  }

  @Post('/collect-item')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Coletar um item',
    description:
      'Registra a coleta de um item pelo usuário autenticado. Valida se o item existe, ainda não foi coletado e se o usuário está a no máximo 50 metros do item.',
  })
  @ApiResponse({
    status: 201,
    description: 'Item coletado com sucesso',
    type: CollectItemSchema,
  })
  @ApiResponse({
    status: 400,
    description:
      'Dados inválidos, item já coletado ou usuário muito distante do item',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado (token inválido ou ausente)',
  })
  @ApiResponse({ status: 404, description: 'Item ou usuário não encontrado' })
  async collectItem(@Request() req, @Body() collectItemDto: CollectItemDto) {
    const userId = req.user.sub;
    const useCase = new CollectItem(
      this.userRepository,
      this.itemRepository,
      this.transactionManager,
    );
    const result = await useCase.execute({
      userId,
      itemId: collectItemDto.itemId,
      userLatitude: collectItemDto.userLatitude,
      userLongitude: collectItemDto.userLongitude,
    });
    return result;
  }
}
