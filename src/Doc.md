What We Are Building

padisquare-api/
├── src/
│   ├── vendors/          ← vendor registration & login
│   ├── products/         ← product CRUD
│   ├── auth/             ← JWT authentication
│   └── common/           ← shared utilities


The Order We Build Things

We build in this exact order because each piece depends on the previous:

1. Database connection (MongoDB)

2. Vendor module (registration & login)

3. Auth module (JWT)

4. Product module (CRUD with vendor isolation)

5. Swagger documentation

6. README and GitHub

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.setGlobalPrefix('api/v1');
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

=> "app.setGlobalPrefix('api/v1')" -> This means all your "routes" automatically start with "api/v1".

=> So your "vendor routes" will be "api/v1/vendors" and product routes will be "/api/v1/products".

=> This is the professional REST API convention Jonas also used in his course.


Create The Vendor Schema:

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VendorDocument = Vendor & Document;

@Schema({ timestamps: true })
export class Vendor {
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

Breaking It DOwn

@Schema({ timestamps: true })" Creates the schema and automatically adds "createdAt" and "updatedAt" fields to every "vendor document". Jonas did this manually in Mongoose --- NestJS does it with one option.


@Prop() --- This is the NestJS equivalent of defending fields in a Mongooose schema. Jonas wrote:

name:{
  type: String,
  required: true
}

NestJS writes:

@Prop({ required: true })
name: string;

Same thing, cleaner syntax.

* "select: false" -> on "Password". This means whenever you "query" vendors from the database, the "password field" is automatically "excluded" from results. Jonas used this same pattern to protect passwords from being sent to the client accidently.

* "unique: true" --> "on email". No two vendors can have the same email. Same as Jonas's schema validation.


* "VendorDocument = Vendor & Document" -> This TypeScript type combines your "Vendor class" with "Mongoose's Document type" so you get full TypeScript support when working with vendor documents.

* "SchemaFactory.createForClass(Vendor)" --> This converts your "Vendor class" into an actual "Mongoose schema" that MongoDB understands.

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VendorsController } from './vendors.controller';
import { VendorsService } from './vendors.service';
import { Vendor, VendorSchema } from './schemas/vendor.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Vendor.name, schema: VendorSchema }
    ]),
  ],
  controllers: [VendorsController],
  providers: [VendorsService],
  exports: [VendorsService],
})
export class VendorsModule {}

Breaking It Down

"MongooseModule.forFeature()" -->> This registers your "Vendor schema" specifically for the VendorsModule.

=>> Think of it like telling NestJS "the Vendors module owns this schema and can use it.


"exports: [VendorsService] " -> This makes "VendorsService" available to other modules that need it. 

=> FOr example our "AUthModule" will need to check if a vendor exists during login --- it can only do that if "VendorsService" is exported from here.


#===========================================#
------ Create DTO Folder and Flies --------
#===========================================#

=>> Inside your "vendors" folder create a new folder called "dto".

File 1:

import { IsString, IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class CreateVendorDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}

File 2:

import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginVendorDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}

Breaking It Down

"@IsEmail()" --> Validates that the "field" is a properly formatted email address like "vendor@example.com". 

=>> It someone sends "email": "notanemail" the "request" is rejected automatically.

@MinLength(8) -> Password must be at lease 8 characters. 

=> If someone sends "password": "123" the "request" is "rejected".


<<>> Why two "separate DTOs?"

==>> Registration needs "name","email" and "password". 

==>>Login only needs "email" and "password".

=>> Each "DTO" describes exactly what that "specific endpoint needs" --- nothing more nothing less.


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

Breaking It Down

"@InjectModel(Vendor.name)" --> This is "Dependency Injection" for your MongoDB model. 

=> It injectss the "Vendor model" into your "service" so you can "query" the database.

"ConflictException" -> This is a "built in NestJS exception" that sends a "409 Conflict HTTP status."

=> We use it when a "vendor" tries to "register" with an "email that already exists".

=> This is the NestJS equivalent of Jonas's "AppError class".

"bcrypt.hash(createVendorDto.password, 12)" --> You know this from Jonas --- hashing the password before saving to database. The "12" is the salt rounds.

".select('+password')" --> Remember in our schema we set "select: false" on password?

=> This means password is "excluded" from all "queries" by default.

=> When we need the password specifically for "login verification", we use ".select('+password')" to explicitly include it.

"NotFoundException" --> Sends a "404 Not Found" HTTP status when a vendor doesn't exist.

Built into NestJS --- no need to create custom error classes.


Understanding "this" Deeply

Let me use a real analogy first.

Imagine you work at Fardelins office. The office has:

* A printer

* A phone

* A computer

When YOU say "use the printer" you mean the printer in YOUR office --- not the printer in another company's office.

"this" works exactly the same way in a class

Example To Make It Crystal Clear

@Injectable()
export class VendorsService {
  constructor(
    @InjectModel(Vendor.name)
    private vendorModel: Model<VendorDocument>,
  ) {}

  async create(createVendorDto: CreateVendorDto) {
    // "this" means THIS VendorsService instance
    // "this.vendorModel" means the vendorModel 
    // that belongs to THIS VendorsService
    const result = await this.vendorModel.findOne({...});
  }
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private productModel: Model<ProductDocument>,
  ) {}

  async findAll() {
    // "this" here means THIS ProductsService instance
    // "this.productModel" means the productModel
    // that belongs to THIS ProductsService
    const result = await this.productModel.find();
  }
}

See how both services have their own "this"?

=>> When "VendorsService" says "this.vendorModel it means its own "vendorModel".

=>> When "ProductsService" says "this.productModel" it means its own "productModel"


They never mix up or touch each other's "models" because "this" always refers to the "current class instance" only

Simple JavaScript Example


Understanding "bcrypt.hash"

const hashedPassword = await bcrypt.hash(createVendorDto.password, 12)

Let me break every single piece

What Is "createVendorDto.password"

=> Remember "createVendorDto" is the "object" that came from the "registration request".

=> When a vendor "registers" they send:

{
  "name": "Chukwuemeka",
  "email": "chukwuemeka@gmail.com",
  "password": "mypassword123"
}

NestJS puts this into "createVendorDto".

So :

createVendorDto.name     // = "Chukwuemeka"
createVendorDto.email    // = "chukwuemeka@gmail.com"
createVendorDto.password // = "mypassword123"

=> "createVendorDto.password" -> is simply accessing the "password field" from that "incoming object". Like accessing a "property" from any JavaScript Object.


<<>> What Does "bcrypt.hash" Do?

"bcrypt.hash" -> takes a "plain text password" and transform it into a completely unrecognizable string".

Example:

// Plain text password from request
"mypassword123"

// After bcrypt.hash with salt rounds 12
"$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/UrFIeJlOZ7Fwuq2K"
```

Those two represent the exact same password. But:
- If your database gets hacked, the attacker sees only the hash — completely useless to them
- You can never reverse the hash back to the original password
- bcrypt can verify if a plain password matches a hash without reversing it

The `12` is salt rounds. Think of it like this:
```
Salt rounds 1  = locks your door once        = fast but weak
Salt rounds 12 = locks your door 4096 times  = slower but very strong


<> What Is "await" Doing Here?

Hashing is not instant --- it takes a tiny amount of time especially with 12 salt rounds.

-> "await" pauses execution until the hashing" is complete and the result is ready. Then stores the result in "hashedPassword".


const hashedPassword = await bcrypt.hash(createVendorDto.password, 12);
// hashedPassword = "$2b$12$LQv3c1yqBWVHxkd0LHAkCO..."


<<>> Understanding "new this.vendorModel"

const vendor = new this.vendorModel({
  ...createVendorDto,
  password: hashedPassword,
})

What is "new this.vendorModel()"?

=> "this.vendorModel" is your "Mongoose Model" --- the blueprint of a vendor document.

=> Using "new" with it creates a "new vendor document instance" in memory --- meaning it exists in your computer's RAM but has NOT been saved to MongoDB yet.


Think of it like filling out a form on paper before  submitting it:

1. Step 1: Pick up blank form  = this.vendorModel

2. Step 2: Fill in the details  = new this.vendorModel({...})

3 STep 3: Submit the form  = vendor.save()

=>The form exists in your hands but the office doesn't have it yet until you.


What Is "...createVendorDto?

=> The spread operator "..." copies "all properties" from "createVendorDto" into the new object.

Remember:createVendorDto" contains

{
  name: "Chukwuemeka",
  email: "chukwuemeka@gmail.com",
  password: "mypassword123"  // plain text - DANGEROUS
}

So "...createVendorDto" spreads all three fields into the new vendor object.

=> So "...createVendorDto" spreads "all three fields" into the new vendor object:

{
  name: "Chukwuemeka",        // copied from createVendorDto
  email: "chukwuemeka@gmail.com", // copied from createVendorDto
  password: "mypassword123"   // copied from createVendorDto
}


What Is "password: hashedPassword?

This OVERRIDES the password that was spread form "createVendorDto".

So the final object becomes:

{
  name: "Chukwuemeka",            // from ...createVendorDto
  email: "chukwuemeka@gmail.com", // from ...createVendorDto
  password: "$2b$12$LQv3c1..."    // OVERRIDDEN with hashed version
}

The plain text" password is replaced with the hash.



// Step 1: createVendorDto contains
createVendorDto = {
  name: "Chukwuemeka",
  email: "chukwuemeka@gmail.com",
  password: "mypassword123"        // dangerous plain text
}

// Step 2: bcrypt hashes the password
hashedPassword = "$2b$12$LQv3c1yqBWVHxkd0..."

// Step 3: new this.vendorModel spreads createVendorDto
// but overrides password with hashed version
const vendor = new this.vendorModel({
  name: "Chukwuemeka",             // from spread
  email: "chukwuemeka@gmail.com",  // from spread
  password: "$2b$12$LQv3c1yq..."   // overridden with hash
})

// vendor now exists in memory but NOT in database yet


return vendor.save();
```

This is the final step. `vendor` currently exists only in memory. `.save()` takes that document and writes it permanently to MongoDB.

After `.save()`:
- The vendor exists in your MongoDB Atlas database forever
- It survives server restarts
- It gets a unique `_id` generated by MongoDB automatically
- It gets `createdAt` and `updatedAt` timestamps added automatically

Then `return` sends the saved vendor document back to whoever called this `create` method — which will be your controller, which will send it back to the client as a response.

---

# The Complete `create` Flow In Plain English

Let me put it all together as a story:
```
1. Vendor sends registration request with name, email, password

2. createVendorDto receives that data
   { name: "Chukwuemeka", email: "...", password: "mypassword123" }

3. We check database - does a vendor with this email already exist?
   → If YES: throw ConflictException, stop everything
   → If NO: continue

4. Hash the plain text password
   "mypassword123" → "$2b$12$LQv3c1yq..."

5. Create new vendor document in memory
   combining all fields but with hashed password

6. Save vendor to MongoDB permanently
   vendor now lives in database forever

7. Return the saved vendor to the controller
   controller sends it as HTTP response to client
```

---

## Is `create` The First Step?

Yes — `create` is the first real database operation in your application. The order of operations when a registration request comes in is:
```
HTTP Request hits POST /api/v1/vendors/register
        ↓
ValidationPipe checks CreateVendorDto
        ↓
Controller receives valid data
        ↓
Controller calls vendorsService.create(dto)  ← FIRST STEP
        ↓
Service checks for existing vendor
        ↓
Service hashes password
        ↓
Service saves to MongoDB
        ↓
Service returns saved vendor
        ↓
Controller sends response to client