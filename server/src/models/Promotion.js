import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 title:{type:String,required:true,trim:true,maxlength:100},
 description:{type:String,trim:true,maxlength:500,default:''},
 code:{type:String,trim:true,uppercase:true,maxlength:30,default:''},
 discountType:{type:String,enum:['percent','fixed'],required:true},
 discountValue:{type:Number,required:true,min:1},
 active:{type:Boolean,default:false},
 startsAt:{type:Date,required:true},
 endsAt:{type:Date,required:true}
},{timestamps:true});
schema.index({active:1,startsAt:1,endsAt:1});
export default mongoose.model('Promotion',schema);
