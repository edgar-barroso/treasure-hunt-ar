import { CreateItem } from '@/application/usecase/Item/CreateItem';
import { DeleteItem } from '@/application/usecase/Item/DeleteItem';
import { GetItem } from '@/application/usecase/Item/GetItem';
import { UpdateItem } from '@/application/usecase/Item/UpdateItem';
import type { ItemRepository } from '@/domain/repository/ItemRepository';
import type { ItemDAO } from '@/application/dao/ItemDAO';
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { FetchItemsDto } from './dto/fetch-items.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  FetchItemsSchema,
  ItemSchema,
} from '@/presentation/swagger/schemas/item.schema';
import { Public } from '@/presentation/auth/auth.decorator';
import { Roles } from '@/presentation/auth/roles.decorator';
import { FetchItems } from '@/application/query/FetchItems';
import { FetchNearbyItems } from '@/application/query/FetchNearbyItems';
import { env } from '@/env';

@ApiTags('Itens')
@Controller('item')
export class ItemController {
  constructor(
    @Inject('ITEM_REPOSITORY')
    private readonly itemRepository: ItemRepository,
    @Inject('ITEM_DAO')
    private readonly itemDAO: ItemDAO,
  ) {}

  @Roles('ADMIN')
  @Post()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Criar um novo item (requer role ADMIN)' })
  @ApiResponse({
    status: 201,
    description: 'Item criado com sucesso',
    type: ItemSchema,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({
    status: 403,
    description: 'Acesso negado - requer role ADMIN',
  })
  async create(@Body() body: CreateItemDto) {
    const createItem = new CreateItem(this.itemRepository);
    return await createItem.execute(body);
  }

  @Public()
  @Get('nearby')
  @ApiOperation({
    summary: 'Buscar itens próximos a uma coordenada',
    description:
      'Busca todos os itens em um raio específico (padrão 500m) da coordenada fornecida. Usa cache Redis com TTL de 30s.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de itens próximos encontrados',
    type: FetchItemsSchema,
  })
  @ApiResponse({
    status: 400,
    description:
      'Parâmetros inválidos (latitude/longitude fora do range ou formato incorreto)',
  })
  async fetchNearby(@Query() query: FetchItemsDto) {
    const fetchNearbyItems = new FetchNearbyItems(this.itemDAO);
    const result = await fetchNearbyItems.execute(query);
    return result;
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Buscar item por ID' })
  @ApiResponse({
    status: 200,
    description: 'Item encontrado',
    type: ItemSchema,
  })
  @ApiResponse({
    status: 404,
    description: 'Item não encontrado',
  })
  async findOne(@Param('id') id: string) {
    const getItem = new GetItem(this.itemRepository);
    return await getItem.execute({ id });
  }

  @Roles('ADMIN')
  @Get('/page/:page')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Buscar todos os itens paginados (requer role ADMIN)',
  })
  @ApiQuery({
    name: 'pageLength',
    required: false,
    type: Number,
    description: 'Quantidade de itens por página',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista paginada de todos os itens',
    type: FetchItemsSchema,
  })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({
    status: 403,
    description: 'Acesso negado - requer role ADMIN',
  })
  async findAll(
    @Param('page') page: number,
    @Query('pageLength') pageLength?: number,
  ) {
    const fetchItems = new FetchItems(this.itemDAO);
    const { items, total } = await fetchItems.execute({ page, pageLength });
    return {
      items,
      total,
      page,
      pageLength: pageLength || env.MAX_PAGE_LENGTH,
    };
  }

  @Roles('ADMIN')
  @Put(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Atualizar item (requer role ADMIN)' })
  @ApiResponse({
    status: 200,
    description: 'Item atualizado com sucesso',
    type: ItemSchema,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({
    status: 403,
    description: 'Acesso negado - requer role ADMIN',
  })
  @ApiResponse({
    status: 404,
    description: 'Item não encontrado',
  })
  async update(@Param('id') id: string, @Body() body: UpdateItemDto) {
    const updateItem = new UpdateItem(this.itemRepository);
    return await updateItem.execute({ id, ...body });
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Deletar item (requer role ADMIN)' })
  @ApiResponse({
    status: 200,
    description: 'Item deletado com sucesso',
    type: ItemSchema,
  })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({
    status: 403,
    description: 'Acesso negado - requer role ADMIN',
  })
  @ApiResponse({
    status: 404,
    description: 'Item não encontrado',
  })
  async delete(@Param('id') id: string) {
    const deleteItem = new DeleteItem(this.itemRepository);
    return await deleteItem.execute({ id });
  }
}
