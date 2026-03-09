import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Vendor, VendorDocument } from './schemas/vendor.schema';
import { CreateVendorDto } from './dto/create-vendor.dto';

@Injectable()
export class VendorsService {
  constructor(
    @InjectModel(Vendor.name)
    private vendorModel: Model<VendorDocument>,
  ) {}

  async create(createVendorDto: CreateVendorDto): Promise<VendorDocument> {
    const existingVendor = await this.vendorModel.findOne({
      email: createVendorDto.email,
    });

    if (existingVendor) {
      throw new ConflictException('Vendor with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(createVendorDto.password, 12);

    const vendor = new this.vendorModel({
      ...createVendorDto,
      password: hashedPassword,
    });

    return vendor.save();
  }

  async findByEmail(email: string): Promise<VendorDocument> {
    const vendor = await this.vendorModel
      .findOne({ email })
      .select('+password');

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }

  async findById(id: string): Promise<VendorDocument> {
    const vendor = await this.vendorModel.findById(id);

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }
}