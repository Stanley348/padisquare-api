import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { VendorDocument } from '../vendors/schemas/vendor.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private productModel: Model<ProductDocument>,
  ) {}

  async create(
    createProductDto: CreateProductDto,
    vendor: VendorDocument,
  ): Promise<ProductDocument> {
    const product = new this.productModel({
      ...createProductDto,
      vendor: vendor._id,
    });
    return product.save();
  }

  async findAll(
    vendorId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<object> {
    const skip = (page - 1) * limit;

    const products = await this.productModel
  .find({ vendor: new Types.ObjectId(vendorId), isDeleted: false })
  .skip(skip)
  .limit(limit)
  .sort({ createdAt: -1 });

const total = await this.productModel.countDocuments({
  vendor: new Types.ObjectId(vendorId),
  isDeleted: false,
});

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, vendorId: string): Promise<ProductDocument> {
    const product = await this.productModel.findOne({
  _id: new Types.ObjectId(id),
  vendor: new Types.ObjectId(vendorId),
  isDeleted: false,
});

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
    vendorId: string,
  ): Promise<ProductDocument> {
    const product = await this.productModel.findOne({
  _id: new Types.ObjectId(id),
  isDeleted: false,
});

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.vendor.toString() !== vendorId.toString()) {
      throw new ForbiddenException(
        'You are not allowed to update this product',
      );
    }

    Object.assign(product, updateProductDto);
    return product.save();
  }

  async remove(id: string, vendorId: string): Promise<ProductDocument> {
    const product = await this.productModel.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.vendor.toString() !== vendorId.toString()) {
      throw new ForbiddenException(
        'You are not allowed to delete this product',
      );
    }

    product.isDeleted = true;
    return product.save();
  }
}
