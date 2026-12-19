import mongoose from 'mongoose';
const schema = new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:100},
 description:{type:String,required:true,trim:true,maxlength:500},
 price:{type:Number,required:true,min:0},
 image:{type:String,required:true},
 category:{type:mongoose.Schema.Types.ObjectId,ref:'Category',required:true},
 rating:{type:Number,default:4.8,min:0,max:5},
 extras:[{group:{type:String,required:true,trim:true,maxlength:40},name:{type:String,required:true,trim:true,maxlength:60},price:{type:Number,required:true,min:0},available:{type:Boolean,default:true}}],
 featured:{type:Boolean,default:false},
 available:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model('Product',schema);