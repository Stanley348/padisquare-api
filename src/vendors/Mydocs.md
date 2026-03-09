<<>> The Complete VendorService --- Master Explanation

import { Injectable } from '@nestjs/common';

@Injectable()
export class VendorsService {
  constructor(
    @InjectionModel(Vendor.name)
    private vendorModel: Model<VendorDocument>,
  ){}

  async create(createVendorDto: CreateVendorDto): Promise<VendorDocument>{
    const existingVendor = await this.vendorModel.findOne({ email: createVendorDto.email,});

    if(existingVendor){
      throw new ConflictException('Vendor with this email aready exists')
    }

    const hashedPassword = await bcrypt.hash(createVendorDto.password, 12);

    const vendor = new this.vendorModel({...createVendorDto,password: hashedPassword,});

    return vendor.save();
  }

  async findByEmail(email: string): Promise<VendorDocument>{
    const vendor = await this.vendorModel.findOne({ email }).select('+password');

    if(!vendor){
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }

  async findById(id: string): Promise<VendorDocument>{
    const vendor = await this.vendorModel.findById(id);

    if(!vendor){
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }
}





<> What Is This File and Why Does It Exist?

=> Before touching any line of code understand this:

=>> "VendorsService" is the "brain" of your "vendor feature"

>= In "real production applications" you never put "business logic" inside "controllers" Why? Because:

1. Controllers should only "receive requests" and "send responses"

2. If you put "logic" in "controllers" your code becomes "messy" and impossible to test

3. If you need the same logic in two different places you would repeat yourself.

So NestJS enforces this separation:

* Controller = traffic director (receives and responds)

* Service    = brain (thinks and does the actual work)


<> Real world analogy: Think of a hospital:

* Reception desk     = Controller (receives patients)

* Doctor             = Service (does the actual medical work)

* Patient records DB = MongoDB (stores everything permanently)

=> The receptionist never performs surgery.

=> The doctor never sits at the 'reception desk.

* Each has their own job.


Line By Line ---- The Imports

import { Injectable } from '@nestjs/common'; 

What is this? This imports the "Injectable" decorator from NestJS.

What does "Injectable mean?"-> 

"Injectable" is a "label" that tells NestJS:

"This class can be injected into other classes automatically".

-> Without "@Injectable()" NestJS would not know this "class" exists in its "dependency injection system".

-> You could not "inject" it into your "controller".

Real world analogy: Think of "@Injectable()" as a "work ID badge" at Fardelins. 

Only employees with ID badges can enter the building and work.

-> Classes without "@Injectable()" cannot enter "NestJS's system"



<<>> The Class Declaration

@Injectable()
export class VendorsService{}

=> "@Injectable()" -> The decorator we just explained --- "registers" this "class" in "NestJS's dependency injection system"

=> "export" -> Makes this "class" available to be imported in other files.

Without "export" only this file could use it.

=> "class VendorsService" -> Creates a "TypeScript class" named "VendorsService".

=> All "vendor-related business logic" lives inside this "class".

=> Why a class and not just function?

-> Classes allow:

* Dependency injection through constructor

* Organized grouping of related methods

* TypeScript type safety throughout


<<>> The Constructor --- The Foundation

constructor(
  @InjectModel(Vendor.name)
  private vendorModel: Model<VendorDocument>,
) {}

What is a Constructor?

A constructor is a "special method" that "runs automatically" when NestJS "creates" an "instances of VendorsService."

-> It is like the setup instructions for a "new employee on their first day".

=> "@InjectModel(Vendor.name)" --> This decorator tells NestJS:

"Please find the' Mongoose model' that was 'registered' with the name 'Vendor' and give it to me."

Remember in "vendors.module.ts" you registered the schema:

MongooseModule.forFeature([
  { name: Vendor.name, schema: VendorSchema }
])

-> That "registration" and this "injection" are connected.

-> You registered the "model" in the "module" and now you are requesting it here. NestJS matches them automatically.


> "Vendor.name" -> Every JavaScript class has a built in ".name" property "returning the class name" as a "string":

Vendor.name // returns "Vendor"

=> So "@InjectModel(Vendor.name)" is identical to "@InjectModel("Vendor")"

-> We use "Vendor.name" instead of the hardcoded string to avoid "typos" and because if you rename the class it updates automatically.

=> "private vendorModel" -> This creates a "private property" called "vendorModel" on the class.

-> Private means "only methods inside VendorsService can use it. Nothing outside can touch it directly.


=> "Model<VendorDocument>" -> This is a "TypeScript generic type."

Let me break it into two parts:

1. First part: "Model"

"Model" --- imported from Mongoose. 

-> This is "Mongoose's Model class" that gives you all "database methods":

.find()          // get all documents

.findOne()       // get one document

.findById()      // get document by MongoDB id

.create()        // create new document

.findByIdAndUpdate() // update document

.findByIdAndDelete() // delete document


2. Second part: <VendorDocument>

<VendorDocument> --> the angle brackets specify "WHAT TYPE" of documents this model works with.

You defined this type in your schema:

export type VendorDocument = Vendor & Document;

-> This combines your "Vendor class" with "Mongoose's Document type" giving you:

* All your "vendor fields(name, email,password)

* All Mongoose document methods(.save(),.populate())

* Full TypeSCript autocomplete in VS Code

-> Why is the constructor body empty "{}"?

Because NestJS handles all the "injection automatically". We just declare what we need in the "parameters" and NestJS provides it. Nothing extra to do in the body.


-> What would happen if you removed the constructor?

"vendorModel" would not exist. 

Every database call in your service would crash with "vendorModel is not defined."



METHOD 1 --- "create()"

async create(createVendorDto: CreateVendorDto): Promise<VendorDocument> {}

* "async" -> This method communicates with MongoDB which takes time --- milliseconds but still time.

* "async" enables using "await" inside so JavaScript "waits" for "each database operation to complete" before moving to the next line.

-> Without "async/await" JavaScript would run all lines simultaneously without waiting for results --- like asking someone a question and walking away before they answer.

* "create" -> The method name. 

Named clearly to describe what it does --- creates a "new vendor".

Clean code principle: always name method to describe their action.

* "createVendorDto: CreateVendorDto" -> Two parts with similar names that confuse beginners.

Let me separate them clearly:

-> "createVendorDto" --- the "parameter name".

Just a "variable" that holds "incoming data" You could name it anything:

// All of these work the same
async create(data: CreateVendorDto)
async create(body: CreateVendorDto)
async create(vendorData: CreateVendorDto)
async create(createVendorDto: CreateVendorDto) // convention

-> We use "createVendorDto" by "NestJS convention" so any developer reading your code immediately understands what it contains.


-> "CreateVendorDto" --- the "TypeScript TYPE" of that parameter.

This tells TypeScript:

// TypeScript now knows createVendorDto has exactly these fields:

createVendorDto.name     // string, required

createVendorDto.email    // valid email string, required

createVendorDto.password // string, minimum 8 chars, required


-> ":Promise<VendorDocument>" --- The return "type of this method".

Since it is "async" it returns a "Promise."

<VendorDocument> -> specifics what the Promise resolves to --- aa vendor document from MongoDB.

This tells TypeScript and any developer reading the code:

"This method will eventually give you back a VendorDocument from the database."

Why specify return types? 

-> In production application return types:

* Catch bugs at compile time before runtime

* Give VS Code full autocomplete on the returned value

* Serve as self-documentation


STEP 1 INSIDE "create" --- Check For Existing Vendor

const existingVendor = await this.vendorModel.findOne({
  email: createVendorDto.email,
});



#=============================================#
 <>-------------AUTH MODULE ---------------<>
#=============================================#


<<>> "AUTH MODULE --- The JWT Login System"

What Is The Auth Module And Why Does It Exist?

Before writing any code understand this:

=>> The "Auth module" has one job ---- "verify who you are and give you a pass".


Think of it like a nightclub:

Nightclub Entrance  = Your API
Bouncer             = Auth Module
ID Card             = JWT Token
VIP List            = Database of registered vendors

When you arrive:
→ Bouncer checks your ID (verifies your email/password)
→ ID is valid? Bouncer gives you a wristband (JWT token)
→ Every time you enter a restricted area you show wristband
→ Bouncer checks wristband (JWT guard) - valid? You pass
→ No wristband? You get rejected immediately         


=>> What We Are Building In Auth MOdule

auth/
├── auth.module.ts        ← registers everything
├── auth.controller.ts    ← handles login route
├── auth.service.ts       ← contains login logic
└── strategies/
    └── jwt.strategy.ts   ← verifies JWT on protected routes


=>> "JwtStrategy is your security guard"

Remember our nightclub analogy:

JWT Token = "wristband" given after login

JwtStrategy = "bouncer" checking "wristband" on every "protected" route.


=> Every time a "vendor" tries to access a "protected endpoint" like "create product" they must send their "JWT token".

JwtStrategy automatically:

1. "Extracts" the "token" from the "request"

2. "Verifies" the "token" is "valid" and not "expired"

3. "Decodes" the "token" to get "vendor information"

4. "Confirms" the "vendor" still exists in "database"

5. Allows or blocks the "request"

>= Without JwtStrategy(bouncer) anyone could access "protected" routes without logging in.


>= The Imports --- Line By Line

=> import { Injectable, UnauthorizedException } from '@nestjs/common';

-> "Injectable" You know this --- "registers" the "class" in "NestJS dependency injection system."

* Without it "JwtStrategy" cannot be "injected" anywhere.

-> "UnauthorizedException" ---- A built in NestJS exception that automatically sends:

{
  "statusCode": 401,
  "message": "Vendor no longer exists",
  "error": "Unauthorized"
}

* 401 is the "HTTP status" code meaning "you are not authorized to access this."


=> import { ConfigService } from '@nestjs/config';

> "ConfigService"

ConfigService -> Gives "accesss" to your ".env" file variables.

* We need it to read "JWT_SECRET":

JWT_SECRET=padisquare_jwt_secret_key_2026

-> Without "ConfigServic"e we cannot access "environment variable" safely.


=> import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

> "PassportStrategy" -> Passport is a popular Node.js authentication library.

* NestJS "wraps" it with "PassportStrategy" to make it work NestJS's system.

> "ExtractJWt" -> A utility from "passport-jwt" that knows "HOW" to pull the "JWT token" out of "incoming requests."

* Specifically from the "Authorization header".

> "Strategy" -> The "JWT strategy" implementation from "passport-jwt". Contains all the "JWT verification logic."

Jonas equivalent:

// Jonas manually verified JWT tokens like this:
const decoded = jwt.verify(token, process.env.JWT_SECRET);

Passport handles all of this automatically for you.


=> import { VendorsService } from '../../vendors/vendors.service';

* Why import "VendorsService"?

After "verifying" the "token" we need to confirm the "Vendor" still exists in the "database".

We use "vendorsService.findById()" for that.


=> The Class Declaration

>= @Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){}

> "@Injectable"

"Registers" "JwtStrategy" in "NestJS dependency injection system"

> "extends PassportStrategy(Stategy)"

This is "TypeScript inheritance". 

"JwtStrategy" EXTENDS PassportStrategy -> meaning it "inherits" all "JWT verification capabilities" from Passport.

Think of it like this:

PassportStrategy(Strategy) = a fully equipped security company

JwtStrategy extends it = YOUR security guard hired from that company inheriting all their training and equipment.

-> Your "JwtStrategy" gets all of "Passport's JWT verification power" plus you add your own custom logic on top.



=> The Constructor

constructor(
  private configService: ConfigService,
  private vendorsService: VendorsService,
) {
  super({
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    ignoreExpiration: false,
    secretOrKey: configService.get<string>('JWT_SECRET'),
  });
}


>= "private configService: ConfigService"

"Injects" ConfigService so we can read ".env" variables.


>= "private vendorsService: VendorsService"

Injects "VendorsService" so we can "verify" vendor exists during "token validation."


>= "super({...})"

Since "JwtStrategy extends PasspartStrategy" we must call "super()" to  "configure" the "parent class".

-> This is mandatory TypeScript "inheritance rule".

* Think of it like this:

You hired a security guard from a security company.

Before they start work you must give them:

-> Instructions on where to find "ID cards(jwtFromRequest)"

-> Whether  expired IDs are accepted (ignoreExpiration)

-> The secret code to verify "IDs" are genuine(secretOrKey)


> Super({...}) = giving those instructions to your security guard


>= "jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken()"

This tells "Passport" WHERE to look for the "JWT token" in "incoming requests."

>= "fromAuthHeaderAsBearerToken()" means look in the "Authorization header with Bearer prefix:

-> Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

-> When a vendor "logs in" they receive a "token". 

-> For every "protected request" they send that "token" in the "Authorization header." 

-> JwtStrategy knows exactly where to find it.


>= Actual Value Being "Extracted:

* From this header:

Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEiLCJlbWFpbCI6ImNodWt3dWVtZWthQGdtYWlsLmNvbSIsImlhdCI6MTYxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c

>= "ExtactJwt" -> extracts just the "token part":

 eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEiLCJlbWFpbCI6ImNodWt3dWVtZWthQGdtYWlsLmNvbSIsImlhdCI6MTYxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c

>= "ignoreExpiration: false"

-> JWT tokens have an "expiry time".

-> We set ours to "7d" in ".env" meaning expire after 7 days.


>= "ignoreExpiration: false" means:

-> Token expired? -> REJECT the request -> vendor must login again

-> Token valid? -> continue processing.


If you set this to "true"

-> Token expired? -> still accepted <- DANGEROUS security hole.


In production always set "ignoreExpiration: false".


>= "securityOkKey: configService.get<string>('JWT_SECRET')"

-> configService.get<string>('JWT_SECRET') reads from your ".env" file: 

JWT_SECRET=padisquare_jwt_secret_key_2026


<> Actual value:

secretOrKey = "padisquare_jwt_secret_key_2026"

This "secret" was used to "SIGN" the "token" during "login".

-> Now it is used to "VERIFY" the token on "protected routes."


Think of it like a "wax seal" on an envelope:

Login:      = pressing your "unique seal" onto the envelope(signing)

Protected route: = checking if the "seal matches"(verifying)

Wrong seal?  = token is fake -> reject immediately.

-> If someone tries to "forge a token" without knowing your secret, verification fails and they are blocked.


The Validate Method

async validate(payload: any) {
  const vendor = await this.vendorsService.findById(payload.sub);

  if (!vendor) {
    throw new UnauthorizedException('Vendor no longer exists');
  }

  return vendor;
}

>= What is "validate()"?

This is a "special method" that "Passport" calls authomatically after successfully "verifying" the "JWT token signature" and "expiry". You never call it manually --- Passport calls it for you.

>= payload: any -> After "Passport" "verifies" the "token" it "decodes" it.

The "decoded content" is called the "payload".

-> When we create the "token" during "login" we will put this inside it:

payload = {
  sub: "507f1f77bcf86cd799439011",  // vendor's MongoDB _id
  email: "chukwuemeka@gmail.com",   // vendor's email
  iat: 1616239022,                  // issued at timestamp
  exp: 1616843822                   // expiry timestamp
}


-> "payload.sub" -> is the vendor's MongoDB "_id".

* We use "sub" by JWT convention --- It stands for "subject" meaning the "owner" of this token.


const vendor = await this.vendorsService.findById(payload.sub)


>= Actual value of "payload.sub":

payload.sub = "507f1f77bcf86cd799439011"


So this becomes:

this.vendorsService.findById("507f1f77bcf86cd799439011")

which queries MongoDB:

Find vendor where _id = "507f1f77bcf86cd799439011"


Result stored in "vendor":

vendor = {
  _id: "507f1f77bcf86cd799439011",
  name: "Chukwuemeka",
  email: "chukwuemeka@gmail.com",
  isActive: true,
  createdAt: "2026-03-05T00:00:00.000Z"
}

//OR

vendor = null // if vendor was deleted from database


>= Why check if vendor stll exists?

Imagine this scenario:

Day 1: Vendor registers and logs in --> gets JWT token valid for 7 days

Day 2: Admin deletes that vendor from database

Day 3: Deleted vendor uses their "still-valid token" to make "requests"

>= Without this "check" the "deleted vendor" could still "access" the system for 7days using their "old token".

>= With this check:

Token is valid

But vendor no longer exists in database

-> UnauthorizedException thrown

-> Request blocked immediately


>= if(!vendor)

If "vendor" is "null" --- vendor was deleted from database:

throw new UnauthorizedException('Vendor no longer exists');

Sends:

{
  "statusCode": 401,
  "message": "Vendor no longer exists",
  "error": "Unauthorized"
}


>= "return vendor"

If vendor exists return the full vendor document.

This is extremely important --- whatever "validate()" returns gets automatically attached to the "request object" as "request.vendor".

This means in any "protected controller" you can access the "currently logged in" vendor like this:


@Get('profile')
getProfile(@Request() req) {
  console.log(req.vendor);
  // {
  //   _id: "507f1f77bcf86cd799439011",
  //   name: "Chukwuemeka",
  //   email: "chukwuemeka@gmail.com"
  // }
}


The Complete Flow When A Protected Request Comes In

STEP 1 --- VENDOR SENDS REQUEST

GET /api/v1/products

Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiJ9..."
}

STEP 2 --- JWTAUTHGUARD INTERCEPTS

(We build this next)
Sees this is a "protected route"

Activates JwtStrategy automatically

STEP 3 --- EXTRACTJWT
Pulls token from Authorization header:

token = "eyJhbGciOiJIUzI1NiJ9..."


STEP 4 ---- PASSPORT VERIFIES TOKEN

Checks "signature using JWT_SECRET"

Checks "token not expired"

Valid? --> decode payload

Invalid/Expired? -> 401 Unauthorized immediately.


STEP 5 --- PAYLOAD DECODED

payload = {
  sub: "507f1f77bcf86cd799439011",
  email: "chukwuemeka@gmail.com",
  iat: 1616239022,
  exp: 1616843822
}

STEP 6 --- VALIDATE() CALLED AUTHMATICALLY

vendorsService.findById("507f1f77bcf86cd799439011")

-> Found? Continue

-> Not found? 401 Unauthorized


STEP 7 --- VENDOR ATTACHED TO REQUEST

req.vendor = {
  _id: "507f1f77bcf86cd799439011",
  name: "Chukwuemeka",
  email: "chukwuemeka@gmail.com"
}


STEP 8 --- REQUEST REACHES CONTROLLER

Controller runs normally

Has access to "req.vendor"

Knows exactly which vendor is making this request


#==================================================================#
<>-----------------------<> AUTHSERVICE <>-----------------------<>
#==================================================================#

>= "AuthService" -> has one job --- verify a vendor's identity and issue them a "JWT token"

-> Think of it like a passport office:

Vendor arriving = person applying for passport

AuthService  = passport office officer

JWT Token = the passport issued

MongoDB = the government records database.

The officer:

1. Checks your identity documents(email/password)

2. "Verifies" them against government "records" (MongoDB)

3. "Issues" you a "passport"(JWT token)

4. You use that passport everywhere (protected route)


=> The Imports

import { Injectable, UnauthorizedException } from '@nestjs/common';

>= "Injectable" -> You know this well --- "registers AuthService" in "NestJS dependency injection system"

>= "UnauthorizedException" -> Used when "login credentials" are wrong. 

Sends:

{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

-> We use "Invalid credentials" deliberately instead of "Wrong password" or "Email not found." Why? Security.

If you tell attackers exactly what was wrong they can use that information:

* "Email not found" -> attacker knows tot try different email

* "Wrong password" -> attacker knows email exists, tries more passwords

* "Invalid credentials" --> attacker learns nothing useful


=> import { JwtService } from '@nestjs/jwt';

>= "JwtService" -> Provided by "@nestjs/jwt" package we installed at the start.

It contains methods for "creating" and "verifying" "JWT tokens".


The method we use:

jwtService.signAsync(payload)
// Takes your payload object and creates a signed JWT token


Jonas equivalent:

// Jonas manually created tokens like this:
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN
});


-> "JwtService.signAsync()" ---> does exactly this but integrated into NestJS.


=> import { VendorsService } from '../vendors/vendors.service';

Why import VendorsService? 

During "login" we need to find the "vendor by email".

We already built "findByEmail()" in VendorsService.

We reuse it here instead of rewriting the same logic. This is the DRY principle --- Don't Repeat Yourselt.


=> import { LoginVendorDto } from '../vendors/dto/login-vendor.dto';

Why import from vendors/dto?

The "LoginVendorDto" defines what "login data" looks like:


// LoginVendorDto contains:
{
  email: string,    // valid email required
  password: string  // minimum 8 chars required
}

We import it here because AuthService needs to know the "shape of login data" it receives.


=> import * as bcrypt from 'bcrypt';

>= "import * as bcrypt" -> Imports everything from the "bcrypt package" as one object called "bcrypt".

>= "* as" means "import everything and call it "bcrypt".

We need "bcrpty" here for "bcrypt.compare()" --- "verifying" the password during login.


=> The Constructor

constructor(
  private vendorsService: VendorsService,
  private jwtService: JwtService,
) {}

>= "private vendorsService: VendorsService" -> Injects VendorsService.

<> Actual value after injection:

vendorsService = {
  create: function() {...},
  findByEmail: function() {...},  // ← we use this during login
  findById: function() {...}
}


>= "private jwtService: JwtService" -> Injects JwtService.

>= "JwtService" -> Provided by "@nestjs/jwt" package we installed at the start.

It contains methods for "creating" and "verifying" "JWT tokens"

<> Actual value after injection:

jwtService = {
  signAsync: function() {...},    // ← we use this to create token
  verifyAsync: function() {...},
  decode: function() {...}
}


> Empty body "{}" NestJS handles "injection" automatically. Nothing extra needed.


=> The Login Method

async login(loginVendorDto: LoginVendorDto) {}

-> "async" This method talks to MongoDB and creates a "JWT token" --- both take time.

-> "async" enables "await" inside.

>= "login" -> Method name clearly describes its purpose --- handles "vendor login"

>= "loginVendorDto: LoginVendorDto" -> The "parameter" this method receives"

-> When a vendor tries to "login" they send:

{
  "email": "chukwuemeka@gmail.com",
  "password": "mypassword123"
}

After "@Body()" in the controller captures it and passes it here:

loginVendorDto = {
  email: "chukwuemeka@gmail.com",
  password: "mypassword123"
}

>= "LoginVendorDto" -> as the type ensures this data was "validated before reaching here.


STEP 1 --- Find The Vendor

const vendor = await this.vendorsService.findByEmail(
  loginVendorDto.email,
);

>= "loginVendorDto.email" Actual value:

loginVendorDto.email = "chukwuemeka@gmail.com"

>= "this.vendorsService.findByEmail("chukwuemeka@gmail.com");" --> Goes to MongoDB and searches for a "vendor" with that "email(chukwuemeka@gmail.com)"

-> Also includes the "password field" using ".select("+password") which we built earlier.

>= "await" -> Pauses here until MongoDB returns a result.

>= "const vendor" Actual value after "await" completes --- two possible scenarios:

Scenario 1 --- Vendor found:

vendor = {
  _id: "507f1f77bcf86cd799439011",
  name: "Chukwuemeka",
  email: "chukwuemeka@gmail.com",
  password: "$2b$12$LQv3c1yqBWVHxkd0LHAkCO...", // included because select('+password')
  isActive: true,
  createdAt: "2026-03-05T00:00:00.000Z"
} 

Scenario 2 --- Vendor not found:

// findByEmail() throws NotFoundException automatically
// Login stops here with 404 error
// Code below never runs


STEP 2 --- Verify The Password

>= const isPasswordValid = await bcrypt.compare(
  loginVendorDto.password,
  vendor.password,
);


>="bcrypt.compare()" -> Takes two arguments:

Argument 1 --- "loginVendorDto.password":

loginVendorDto.password = "mypassword123"  // plain text from request


Argument 2 --- "vendor.password":

vendor.password = "$2b$12$LQv3c1yqBWVHxkd0LHAkCO..."  // hashed from database

=> "bcrypt" "compares" them(plain text password from request and hashed password from database) using its own alogrithm. 

-> It "hashes" the "plain text password" and checks if it matches the "stored hash".

>= Important: "bcrypt" NEVER "unhashes" the "stored password".

-> It "hashes" the "incoming password" and "compares" the "two hashes".

-> This is why "hashing" is safe.

>= "await"-> bcrypt.compare() takes a tiny amount of time. "await" waits for the result.

>= const isPasswordValid" Actual value --- only two possibilities:

isPasswordValid = true   // passwords match ✅
// OR
isPasswordValid = false  // passwords don't match ❌


STEP 3 --- Check Password Result

if (!isPasswordValid) {
  throw new UnauthorizedException('Invalid credentials');
}

>= "isPasswordValid" -> If "isPasswordValid" is "false" --- passwords don't match:

!false = true  // enter the if block
!true  = false // skip the if block


>= If passwords don't match throw "UnauthorizedException".

-> Execution stops completely. Nothing below runs.


STEP 4 --- Create The JWT Payload

const payload = {
  sub: vendor._id,
  email: vendor.email,
};

>= "payload" -> This is the data we embed "INSIDE" the "JWT token".

-> It is "readable" by anyone who has the "token" but cannot be tempered with without the "secret".

Actual value:

payload = {
  sub: "507f1f77bcf86cd799439011",  // vendor's MongoDB _id
  email: "chukwuemeka@gmail.com"    // vendor's email
}

>= "sub" -> Short for "subject" --- "JWT standard convention" for "identifying who this "token" belongs to. 

-> We use the vendor's MongoDB "_id" because it is "unique" and never changes.


>= Why only "_id" and "email" ?

-> Keep the payload small.

-> Only include what you need.

-> Never put sensitive data like "passwords in JWT payload" --- anyone can decode a "JWT token" and read its contents.


Jonas equivalent:

// Jonas created payload like this:
const token = jwt.sign({ id: user._id }, secret, { expiresIn: '7d' });
// We use sub instead of id by JWT standard convention


STEP 5 --- Sign The Token

const token = await this.jwtService.signAsync(payload);


>= "this.jwtService.signAsync(payload)"

-> Takes the "payload" and "creates" a "signed JWT token" using:

- The "payload" we defined above

- The "JWT_SECRET" from ".env" --- used to sign

- The "JWT_EXPIRES_IN" from ".env" --- sets expiry to 7 days


>= "await" 

-> "Token signing" is "async". Wait for it to complete.

>= const token"

-> Actual value - a long encoded string:

token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEiLCJlbWFpbCI6ImNodWt3dWVtZWthQGdtYWlsLmNvbSIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxNjE2ODQzODIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"


This "token" has three parts separated by dots:

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9         ← header (algorithm info)

.
eyJzdWIiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEi ← payload (vendor data)

.
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c  ← signature (verification)

=> The "vendor receives" this "token" and sends it with every "future protected request"


STEP 6 --- Return The Response

return {
  status: 'success',
  message: 'Login successful',
  data: {
    token,
    vendor: {
      id: vendor._id,
      name: vendor.name,
      email: vendor.email,
    },
  },
};

>= "token" Shorthand for "token: token".

-> The "JWT token" the vendor will use for all future "protected requests."

Actual value in response:

{
  "status": "success",
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "vendor": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Chukwuemeka",
      "email": "chukwuemeka@gmail.com"
    }
  }
}

=> Why return vendor info alongside the "token?"

-> The "frontend" needs "vendor information" immediately after "login" --- to display the "vendor's name", set up their dashboard etc. 

-> Without "returning" it the frontend would need to make an extra API call just to get the "vendor's name".

>= "Why NOT include password in response?"

Never. Under any circumstances. Even hashed. The password never leaves server in any response.


=>> The Complete Login Flow

STEP 1 --- VENDOR SENDS REQUEST

POST/api/v1/auth/login

Body: {
  "email": "chukwuemeka@gmail.com",
  "password": "mypassword123"
}


STEP 2 --- VALIDATION PIPE

Checks body against "LoginVendorDto":

-> email is valid email format?

-> password is 8+ characters?

Valid -> continue to controller


STEP 3 --- AUTH CONTROLLER
(We build this next)

Receives "validated body"

Calls "authService.login(loginVendorDto)"

Waits for service response

STEP 4 --- AUTH SERVICE

login() method runs:

-> findByEmail("chukwuemeka@gmail.com")

  -> Found in MongoDB with password

  -> Not found --> 404 NotFoundException

--> bcrypt.compare("mypassword123", "$2b$12$...")

  -> Passwords match: isPasswordValid = true

  -> Don't match: isPasswordValid = false -> 401


---> Create payload:
{ sub: "507f1f77...", email: "chukwuemeka@gmail.com" }

-> Sign token:
  "eyJhbGciOiJIUzI1NiJ9..."


STEP 5 --- VENDOR RECEIVES

{
  "status": "success",
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "vendor": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Chukwuemeka",
      "email": "chukwuemeka@gmail.com"
    }
  }
}

STEP 6 --- VENDOR USES TOKEN

For every "protected request" they send:

Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiJ9..."
}

-> "JwtStrategy" verifies this token automatically



Step 1 --- Update AuthController

import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginVendorDto } from '../vendors/dto/login-vendor.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginVendorDto: LoginVendorDto) {
    return this.authService.login(loginVendorDto);
  }
}


=> Complete Deep Dive --- AuthController

>= "AuthController is the front door for "authentication"

-> It has ONE job --- "receive login requests and hand them to AuthService"

Real world analogy:

Airport Check-in Desk = AuthController
├── Receives passengers (HTTP requests)
├── Checks their ticket format (DTO validation)
├── Sends them to security (AuthService)
└── Gives them boarding pass (JWT token response)

The desk agent does NOT verify passports themselves

They send "passengers" to the right department.


Line-By-Line

The Imports

import { Controller, Post, Body } from '@nestjs/common';

You know all three of these deeply already:

* "Controller" ---- decorator that marks this class as a "controller" and sets "route prefix"

* "Post" --- decorator that marks a method as "handling POST HTTP requests"

* "Body" --- decorator that extracts the request body


=> import { AuthService } from './auth.service';

"./" -> means same folder

-> Actual value of AuthService after import:

AuthService = {
  login: async function(loginVendorDto) {
    // finds vendor by email
    // verifies password
    // creates JWT token
    // returns token + vendor info
  }
}

Why Import AuthService?

-> Controller needs to call "authService.login()". Cannot use something not imported.


=> import { LoginVendorDto } from '../vendors/dto/login-vendor.dto';

-> Why import from vendors folder?

"LoginVendorDto" -> was created in the "vendors dto" folder because it describes "vendor login data". We reuse it here instead of creating a duplicate.

Actual value of LoginVendorDto:

LoginVendorDto = {
  email: string,    // must be valid email
  password: string  // must be minimum 8 characters
}


=> The Controller Decorator

@Controller('auth')
```

Sets the base route prefix. Combined with global prefix:

Global prefix:     /api/v1
Controller prefix: /auth
───────────────────────────
Base route:        /api/v1/auth

-> All "routes inside this controller starts with "/api/v1/auth"


>= The Class Declaration

export class AuthController {}

"export" --> makes this class importable by auth.module.ts

"AuthController" --- follows NestJS naming convention: "FeatureNameController


>= The Constructor

constructor(private readonly authService: AuthService) {}

-> NestJS injects AuthService automatically.

-> Actual value of "authService" after injection:

authService = {
  login: async function(loginVendorDto) {
    // Step 1: findByEmail(email)
    // Step 2: bcrypt.compare(password, hashedPassword)
    // Step 3: create JWT payload
    // Step 4: sign JWT token
    // Step 5: return token + vendor info
  }
}

- "private" --- only this controller can access it.

- "readonly" --- cannot be reassigned after injection

Empty "{}" --- NestJS handles everything automatically.

What breaks if removed?

// Without constructor:
this.authService = undefined
this.authService.login() // CRASH
// TypeError: Cannot read properties of undefined


The Route Decorator

>= @Post('login')

-> "@Post" --- handles POST HTTP requests

-> "login" --- route suffix

Full route built:
```
Global prefix:     /api/v1
Controller prefix: /auth
Method suffix:     /login
───────────────────────────
Full route:        /api/v1/auth/login


=> "Why POST for login?"

Login sends sensitive credentials.

POST requests:

-> Body is not visible in URL

-> Body is not stored in browser history

-> Body is not stored in server logs


GET request:

-> Data visible in URL

-> Stored in browser history

-> Stored in Server logs

-> Never use GET for login


The Login Method

async login(@Body() loginVendorDto: LoginVendorDto) {
  return this.authService.login(loginVendorDto);
}

-> "async" --- This method calls "authService.login()" which talks to MongoDB and "creates JWT token" --- both take time.

- "async" enables "await"

Notice we did NOT write "await" here --- we used "return" directly. This works because:

// Both approaches work identically:

// Approach 1 - explicit await:
async login(@Body() loginVendorDto: LoginVendorDto) {
  const result = await this.authService.login(loginVendorDto);
  return result;
}

// Approach 2 - return Promise directly (what we used):
async login(@Body() loginVendorDto: LoginVendorDto) {
  return this.authService.login(loginVendorDto);
}
// NestJS automatically awaits the returned Promise
// and sends the resolved value as HTTP response


>= "@Body() loginVendorDto: LoginVendorDto"

When a "vendor" sends a "login request":

{
  "email": "chukwuemeka@gmail.com",
  "password": "mypassword123"
}


=> "@Body()" --- extracts that "JSON object".

> Actual value stored in "loginVendorDto":

loginVendorDto = {
  email: "chukwuemeka@gmail.com",
  password: "mypassword123"
}

-> "LoginVendorDto" as the type triggers automatic validation:

email is valid email format?

password is 8+ characters

Valid --> continue to method body


Invalid -> automatic rejection:

{
  "statusCode": 400,
  "message": ["email must be an email"],
  "error": "Bad Request"
}

Method never runs ❌


>= "return this.authService.login(loginVendorDto)

-> "this" --- current AuthController instance

-> "authService --- the injected AuthService.

".login()" --- calls the login method in AuthService

"(loginVendorDto)" --- passes the "validated credentials"

Actual value passed to authService.login():

loginVendorDto = {
  email: "chukwuemeka@gmail.com",
  password: "mypassword123"
}

AuthService does all the work and returns:

{
  status: "success",
  message: "Login successful",
  data: {
    token: "eyJhbGciOiJIUzI1NiJ9...",
    vendor: {
      id: "507f1f77bcf86cd799439011",
      name: "Chukwuemeka",
      email: "chukwuemeka@gmail.com"
    }
  }
}

=> The "return value" is automatically sent as the "HTTP response" to the client.


> Why AuthController Is so Simple

You might notice AuthController is such simpler than VendorsController. Only one method, barely any code.

This is intentional and correct. Controllers should be thin:

Fat Controller (WRONG):        Thin Controller (RIGHT):
─────────────────────          ──────────────────────
@Post('login')                 @Post('login')
async login(@Body() dto) {     async login(@Body() dto) {
  // find vendor in DB           return authService.login(dto);
  // verify password           }
  // create payload
  // sign token                All logic lives in AuthService
  // return response           Controller just delegates
}
// Too much responsibility
```

The thinner your controller the better. Controllers that are too fat are hard to test and maintain.


>== Complete Request Floe --- Login

STEP 1 ---- CLIENT SENDS REQUEST

POST /api/v1/auth/login

Body: {
  "email": "chukwuemeka@gmail.com",
  "password": "mypassword123"
}


STEP 2 --- NESTJS ROUTING

Matches /api/v1/auth/login

to AuthController @Post('login') method

STEP 3 --- VALIDATION PIPE 

Checks body against LoginVendorDto:

-> email is valid email?

-> password is 8+ chars?

Valid ---> continue

Invalid → return immediately:
{
  "statusCode": 400,
  "message": ["password must be longer than or equal to 8 characters"],
  "error": "Bad Request"
}


STEP 4 --- CONTROLLER

login() method runs

@Body() extracts body:
loginVendorDto = {
  email: "chukwuemeka@gmail.com",
  password: "mypassword123"
}

Calls: authService.login(loginVendorDto)


STEP 5 --- AUTH SERVICE

-> findByEmail("chukwuemeka@gmail.com")
vendor = {
    _id: "507f1f77...",
    email: "chukwuemeka@gmail.com",
    password: "$2b$12$LQv3c1yq..."
  }

-> bcrypt.compare("mypassword123", "$2b$12$LQv3c1yq...")
  isPasswordValid = true ✅

--> payload = {
    sub: "507f1f77bcf86cd799439011",
    email: "chukwuemeka@gmail.com"
  }

--> token = "eyJhbGciOiJIUzI1NiJ9..."


=> returns {
  status: "success",
  message: "Login successful",
  data: { token, vendor: { id,name,email}}
}


STEP 6 — CLIENT RECEIVES
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "vendor": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Chukwuemeka",
      "email": "chukwuemeka@gmail.com"
    }
  }
}


STEP 7 --- VENDOR STORES TOKEN

Frontend saves token

Sends it with every future protected request

Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiJ9..."
}


#=============================================================#
  🔥--------------------<> AUTHMODULE <>---------------------🔥
#=============================================================#

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { VendorsModule } from '../vendors/vendors.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN'),
        },
      }),
      inject: [ConfigService],
    }),
    VendorsModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtStrategy, PassportModule],
})
export class AuthModule {}


🧠 AuthModule

🥇 "AuthModule" --> Is the "registration office" for "everything authentication-related".

🥇 Remember the Rule:

◀️ Every "feature" in NestJS must be "registered" in a "Module" before NestJS knows it exists.


🎯 AuthModule registers:

🔷 AuthController --- so routes work

🔷 AuthService --- so business logic is available

🔷 JwtStrategy --- so token verification works

🔷 JwtModule --- so token creation works

🔷 PassportModule --- so passport authentication works

🔷 VendorsModule --- so vendor lookup works

◀️ Without "AuthModule" none of these pieces would work together.


🥇 Line By Line

🏀 The Imports At Top

import { Module } from '@nestjs/common';

◀️ The "@Module()" decorator --- you know this well.

⚽ import { JwtModule } from '@nestjs/jwt';

◀️ "JwtModule" -> The NestJS JWT module that provides "JwtService".

◀️ Remember "AuthService" uses "jwtService.signAsync()" to create "tokens."

◀️ "JwtModule" -> is what makes "JwtService" available.

◀️ Actual value if provides:

JwtService = {
  signAsync: function(payload) {
    // creates JWT token using secret and expiry from config
    // returns: "eyJhbGciOiJIUzI1NiJ9..."
  }
}

🏈 import { PassportModule } from '@nestjs/passport';

🔥 "PassportModule"

◀️ Registers "Passport.js" in your NestJS application

🔹 "Passport" is the "authentication middleware" that works with "JwtStrategy" to "verify tokens" on "protected route"

🥇 Without PassportModule:

🔷 "JwtStrategy" exists but has nothing to connect to.

🔷 "Token verification" cannot happen

🔷 "Protected routes" cannot be protected.


🥎 import { ConfigModule, ConfigService } from '@nestjs/config';

◀️ "ConfigModule" --> needed to "read" ".env" variables.

◀️ "ConfigService" --> the service that "reads" ".env" values.


💠 We need these to "read" "JWT_SECRET" and "JWT_EXPIRES_IN" from ".env":

JWT_SECRET=padisquare_jwt_secret_key_2026

JWT_EXPIRES_IN=7d


🏐 import { JwtStrategy } from './strategies/jwt.strategy';

◀️ Your "JwtStrategy" from "strategies folder".

🔷 Must be registered as a "provider" so NestJS knows it exists and uses it for "JWT verification"


🖲️ By importing "VendorsModule" here AuthModule gets access to everything "VendorsModule" exports --- specifically "VendorsService"

◀️ This is what makes this possible in "auth.service.ts"

constructor(
  private vendorsService: VendorsService // works because of this import
)

🧠 The "@Module()" Decorator

@Module({
  imports: [...],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtStrategy, PassportModule],
})

⚫ "imports: [...]"

Other modules this module needs. 

🔷 We import three things:

1. "PassportModule" --- for passport authentication

2. "JwtModule" --- for JWT token creation

3. "VendorsModule" --- for vendor lookup


🟡 "controllers": [AuthController]"

◀️ Registers AuthController so the "login route" works.


🟢 "providers": [AuthService, JwtStrategy]"

◀️ Registers AuthService and JwtStrategy as injectable providers.


🥇 Notice "JwtStrategy" is in "providers" not "controllers"

◀️ That is because "JwtStrategy" is not a "controller" --- it is a "service-like" provider that "Passport" uses internally.


🔵 "exports: [JwtStrategy, PassportModule]"

Makes "JwtStrategy" and "PassportModule" available to other module.


🟡 Why export these?

1️⃣ ProductsModule will need to "protect" its routes

2️⃣ It needs "JwtStrategy" and "PassportModule" to do that.

3️⃣ By exporting them here "ProductsModule" can import "AuthModule" and get access to them automatically.


🍏 PassportModule Registration

PassportModule.register({ defaultStrategy: 'jwt' })

◀️ "PassportModule.register()" -> Configures Passport with your "settings"

◀️ "{ defaultStrategy: 'jwt' }" --> Tells Passport that by default use the "JWT" strategy for authentication

◀️ Actual value this set up:

// When a guard says "authenticate this request"
// Passport automatically uses JwtStrategy
// which verifies the Bearer token in Authorization header

🥇 Without "defaultStrategy: 'jwt'":

1️⃣ Passport does not know which "strategy" to use

2️⃣ Guards cannot "protect routes"

3️⃣ "Token verification" fails.


🍵 JwtModule Registration

JwtModule.registerAsync({
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService) => ({
    secret: configService.get<string>('JWT_SECRET'),
    signOptions: {
      expiresIn: configService.get<string>('JWT_EXPIRES_IN'),
    },
  }),
  inject: [ConfigService],
})


🥇 "registerAsync"

◀️ Used instead of "register" because we need to "wait" for "ConfigService" to load ".env" "values" before configuring "JWT".

🔷 "Async" means it "waits"


🔐 "useFactory"

◀️ A factory function that builds the "JWT configuration".

🔷 It receives "ConfigService" and uses it to read ".env" values.


🥈 Actual value: "padisquare_jwt_secret_key_2026"


🎯 "configureService.get<string>('JWT_EXPIRES_IN')"

◀️ Reads from ".env":

Actual value: "7d"

◀️ So the complete "JWT configuration" becomes:

{
  secret: "padisquare_jwt_secret_key_2026",
  signOptions: {
    expiresIn: "7d"
  }
}

◀️ This means every "token" created by "jwtService.signAsync()" will:

1️⃣ Be "signed" with "secret": "padisquare_jwt_secret_key_2026"
Expire after: 7 days


🥉 "inject: [ConfigService]"

◀️ Tells NestJS to "inject" "ConfigService" into the "factory function".


🔥 The Complete Auth Module Picture

◀️ AuthModule contains and connects:


┌─────────────────────────────────────────┐
│              AUTH MODULE                │
│                                         │
│  IMPORTS:                               │
│  ├── PassportModule ──► enables guards  │
│  ├── JwtModule      ──► enables tokens  │
│  └── VendorsModule  ──► enables vendor  │
│                          lookup         │
│                                         │
│  CONTROLLERS:                           │
│  └── AuthController ──► POST /auth/login│
│                                         │
│  PROVIDERS:                             │
│  ├── AuthService    ──► login logic     │
│  └── JwtStrategy    ──► token verify    │
│                                         │
│  EXPORTS:                               │
│  ├── JwtStrategy    ──► shared with     │
│  └── PassportModule    other modules    │
└─────────────────────────────────────────┘


🧠 How JWT TOkens Are Created ---- The COmplete Picture

.1 First --- What Is A JWT Token Really?

A "JWT token" is made of "THREE parts" separated by dots:

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
.
eyJzdWIiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEiLCJlbWFpbCI6ImNodWt3dWVtZWthQGdtYWlsLmNvbSIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxNjE2ODQzODIyfQ
.
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c

Each part has a name:

Part 1 = HEADER    (algorithm information)

Part 2 = PAYLOAD   (the actual data)

Part 3 = SIGNATURE (verification seal)

📦 Part 1 --- The Header

// Header contains algorithm information
// JWT creates this automatically - you never write it
header = {
  alg: "HS256",  // algorithm used to sign
  typ: "JWT"     // type of token
}

◀️ You never define this. JWT handles it automatically.


🎯 Part 2 --- The Payload

◀️ This is where your question lives.

◀️ The "payload" has "TWO types" of fields:

1️⃣ Type 1 --- YOUR "custom fields"(what YOU define)

// This is what YOU define in auth.service.ts:
const payload = {
  sub: "507f1f77bcf86cd799439011",  // you defined this
  email: "chukwuemeka@gmail.com"    // you defined this
}

You choose what to put here.

◀️ These are the fields YOU need to identify the vendor later.


2️⃣ Type 2 --- AUTOMATIC fields(what JWT adds automatically)

// JWT adds these automatically when you call signAsync():
🔷 iat: 1616239022   // "issued at" - timestamp when token was created

🔷 exp: 1616843822   // "expiry" - timestamp when token expires (iat + 7days)

◀️ You "NEVER" write "iat" and "exp" yourself.

◀️ JWT calculates and "adds" them automatically using the "expiresIn: "7d" you configured in "JwtModule.

🔥 The COMPLETE payload inside the token:

// What actually ends up inside the token:
{
  sub: "507f1f77bcf86cd799439011",  // YOUR field
  email: "chukwuemeka@gmail.com",   // YOUR field
  iat: 1616239022,                  // AUTOMATIC - added by JWT
  exp: 1616843822                   // AUTOMATIC - added by JWT
}

◀️ So you thought the payload had "iat", "exp" and "sub" --- you were RIGHT

🧇 Why Does Payload Come Before Token?

◀️ Yes --- the Payload is defined FIRST because it is used AS THE INGREDIENT to CREATE the token

Think of it like cooking:

👉 Ingredients: = payload

👉 Recipe/Secret = JWT_SECRET

👉 Cooking process = jwtService.signAsync()

👉 Finished dish = JWT token


🧠 JwtAuthGuard

🥇 JwtAuthGuard is the "bouncer" at the door of every "protected route"

👉 Remember our nightclub analogy:

👉 Nightclub = Your API

👉 Bouncer = JwtAuthGuard


🥇 When someone tries to enter a VIP area:

-> Bouncer stops them

-> Checks their "wristband(JWT token)

-> Wristband(JWT token) valid? -> Let them in ✅

-> No "wristband(JWT token)"? -> Block them ❌

-> Fake wristband(JWT token)? -> Block them ❌ 

-> Expired wristband(JWt token)? -> Block them ❌


🟡 Without JwtAuthGuard:

◀️ Anyone can access "protected routes"

◀️ No "token" needed

◀️ Vendor A can see Vendor B's products

◀️ Complete security disaster


🍏 With JwtAuthGuard:

◀️ Every "protected route" requires a "valid JWT token".

◀️ Invalid or missing token = 401 Unauthorized immediately

◀️ Route handler never runs.


🍵 "JwtAuthGuard extends 'AuthGuard('jwt')'"

◀️ "AuthGuard('jwt')" -> comes from "@nestjs/passport".

◀️ It already contains ALL the logic needed to:

-> Extract "JWT token" from "Authorization header

-> Verify "token signature" using "JWT_SECRET"

-> Check "token expiry"

-> Call JwtStrategy.validate()" to confirm vendor exists

-> Attach vendor to "request object"

-> Allow or block the "request"


◀️ ALL of that is already built inside "AuthGuard('jwt')".

◀️ You inherit it all with just "extends AuthGuard('jwt')".


📘 Real world analogy:

AuthGuard('jwt') = a fully trained security company with all equipment and procedures


JwtAuthGuard extends it = You hiring that security company and using all their training without building anything yourself.

Those 4 Lines = signing the contract with the "security company."


Import 1 

🔥 import { Injectable } from '@nestjs/common';


🥇 "Injectable"

◀️ Registers JwtAuthGuard" in NestJS dependency injection system.

🥉 Without "@Injectable()":

JwtAuthGuard cannot be injected

Cannot be used with @UseGuards() decorator

Protected routes stop working


IMport 2

🏀 import { AuthGuard } from '@nestjs/passport';

🥇 "AuthGuard"

A factory function from "@nestjs/passport" that creates a "guard class" configured for a "specific passport strategy"


🥈 "AuthGuard('jwt')" means:

Create a "guard" that uses the "jwt" strategy.

The "jwt" strategy = your JwtStrategy class

Which verifies "Bearer tokens"


◀️ The string "jwt" must match the "strategy name". Remember in "jwt.strategy.ts":

export class JwtStrategy extends PassportStrategy(Strategy)
// PassportStrategy(Strategy) automatically names this 'jwt'
// because Strategy from passport-jwt is the JWT strategy





































