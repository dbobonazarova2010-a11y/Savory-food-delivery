import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 telegramId:{type:String,required:true,unique:true,index:true},
 step:{type:String,default:'idle',enum:['idle','selecting','name','phone','address','comment','payment','confirm','saving','profile_name','profile_phone','profile_address']},
 cart:[{productId:{type:mongoose.Schema.Types.ObjectId,required:true},quantity:{type:Number,required:true,min:1,max:50}}],
 draft:{type:mongoose.Schema.Types.Mixed,default:{}},
 requestId:{type:String,default:''},
 linkAttempts:{type:Number,default:0,min:0,max:8},
 linkLockedUntil:{type:Date,default:null},
 updatedAt:{type:Date,default:Date.now}
},{timestamps:true});
export default mongoose.model('TelegramSession',schema);
