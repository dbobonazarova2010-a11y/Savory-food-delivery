import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 telegramId:{type:String,required:true,unique:true,index:true},
 username:{type:String,default:'',maxlength:80},
 firstName:{type:String,default:'',maxlength:80},
 lastName:{type:String,default:'',maxlength:80},
 name:{type:String,trim:true,maxlength:80,default:''},
 phone:{type:String,trim:true,maxlength:30,default:''},
 address:{type:String,trim:true,maxlength:300,default:''},
 linkedUser:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},
 favorites:[{type:mongoose.Schema.Types.ObjectId,ref:'Product'}]
},{timestamps:true});
export default mongoose.model('TelegramCustomer',schema);
