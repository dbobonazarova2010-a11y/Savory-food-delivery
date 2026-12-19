import mongoose from 'mongoose';
const schema = new mongoose.Schema({
 orderNumber:{type:String,required:true,unique:true},
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},
 telegramUserId:{type:String,default:'',index:true},
 customerName:{type:String,trim:true,maxlength:80,default:''},
 comment:{type:String,trim:true,maxlength:500,default:''},
 paymentMethod:{type:String,trim:true,maxlength:40,default:''},
 sourceRequestId:{type:String,unique:true,sparse:true},
 adminNotificationStatus:{type:String,enum:['pending','sending','sent','failed'],default:'pending'},
 items:[{
  product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true},
  name:{type:String,required:true},
  quantity:{type:Number,required:true,min:1,max:50},
  unitPrice:{type:Number,required:true,min:0},
  selectedExtras:[{
   extraId:{type:mongoose.Schema.Types.ObjectId,required:true},
   group:{type:String,required:true},
   name:{type:String,required:true},
   unitPrice:{type:Number,required:true,min:0}
  }]
 }],
 total:{type:Number,required:true,min:0},
 address:{type:String,required:true,trim:true,maxlength:300},
 phone:{type:String,required:true,trim:true,maxlength:30},
 status:{type:String,enum:['pending','confirmed','preparing','on_the_way','delivered','cancelled'],default:'pending'}
},{timestamps:true});
export default mongoose.model('Order',schema);
