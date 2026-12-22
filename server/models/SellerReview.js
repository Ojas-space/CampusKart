import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 listing:{type:mongoose.Schema.Types.ObjectId,ref:'Listing',required:true},
 seller:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 reviewer:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 rating:{type:Number,required:true,min:1,max:5},
 comment:{type:String,trim:true,maxlength:500,default:''}
},{timestamps:true});
schema.index({listing:1,reviewer:1},{unique:true});
schema.index({seller:1,createdAt:-1});
export default mongoose.model('SellerReview',schema);