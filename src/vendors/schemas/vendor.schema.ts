import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';


export type VendorDocument = Vendor & Document;

@Schema({ timestamps: true })
export class Vendor{
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true, minlength: 8, select: false })
  password: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const VendorSchema = SchemaFactory.createForClass(Vendor);

