import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentVendor } from '../auth/decorators/current-vendor.decorator';
import type { VendorDocument } from '../vendors/schemas/vendor.schema';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  async create(
    @Body() createProductDto: CreateProductDto,
    @CurrentVendor() vendor: VendorDocument,
  ) {
    const product = await this.productsService.create(createProductDto, vendor);
    return {
      status: 'success',
      message: 'Product created successfully',
      data: product,
    };
  }

  @Get()
  async findAll(
    @CurrentVendor() vendor: VendorDocument,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    const result = await this.productsService.findAll(
      vendor._id.toString(),
      parseInt(page),
      parseInt(limit),
    );
    return {
      status: 'success',
      message: 'Products retrieved successfully',
      data: result,
    };
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentVendor() vendor: VendorDocument,
  ) {
    const product = await this.productsService.findOne(
      id,
      vendor._id.toString(),
    );
    return {
      status: 'success',
      message: 'Product retrieved successfully',
      data: product,
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentVendor() vendor: VendorDocument,
  ) {
    const product = await this.productsService.update(
      id,
      updateProductDto,
      vendor._id.toString(),
    );
    return {
      status: 'success',
      message: 'Product updated successfully',
      data: product,
    };
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentVendor() vendor: VendorDocument,
  ) {
    const product = await this.productsService.remove(
      id,
      vendor._id.toString(),
    );
    return {
      status: 'success',
      message: 'Product deleted successfully',
      data: product,
    };
  }
}
