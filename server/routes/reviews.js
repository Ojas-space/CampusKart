import {Router} from 'express';
import mongoose from 'mongoose';
import SellerReview from '../models/SellerReview.js';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import Message from '../models/Message.js';
import {protect} from '../middleware/auth.js';
const router=Router();
router.get('/seller/:sellerId',async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.sellerId))return res.status(400).json({message:'Invalid seller.'});
 const reviews=await SellerReview.find({seller:req.params.sellerId}).populate('reviewer','name').populate('listing','title').sort({createdAt:-1}).limit(50);
 res.json({reviews});
});
router.post('/:listingId',protect,async(req,res)=>{
 const rating=Number(req.body.rating),comment=String(req.body.comment||'').trim();
 if(!Number.isInteger(rating)||rating<1||rating>5)return res.status(400).json({message:'Choose a rating from 1 to 5.'});
 if(comment.length>500)return res.status(400).json({message:'Review must be 500 characters or fewer.'});
 const listing=await Listing.findById(req.params.listingId);
 if(!listing)return res.status(404).json({message:'Listing not found.'});
 if(String(listing.seller)===String(req.user._id))return res.status(403).json({message:'You cannot review your own listing.'});
 if(listing.status!=='sold')return res.status(400).json({message:'Reviews are available after the seller marks the listing sold.'});
 const participated=await Message.exists({listing:listing._id,$or:[{sender:req.user._id,recipient:listing.seller},{sender:listing.seller,recipient:req.user._id}]});
 if(!participated)return res.status(403).json({message:'You can review sellers you have contacted about this listing.'});
 try{
  const review=await SellerReview.create({listing:listing._id,seller:listing.seller,reviewer:req.user._id,rating,comment});
  const stats=await SellerReview.aggregate([{$match:{seller:listing.seller}},{$group:{_id:'$seller',rating:{$avg:'$rating'},ratingCount:{$sum:1}}}]);
  await User.findByIdAndUpdate(listing.seller,{rating:Number(stats[0].rating.toFixed(2)),ratingCount:stats[0].ratingCount});
  res.status(201).json({review:await review.populate('reviewer','name')});
 }catch(err){if(err.code===11000)return res.status(409).json({message:'You have already reviewed this seller for this listing.'});throw err;}
});
export default router;