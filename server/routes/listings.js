import {Router} from 'express';
import Listing from '../models/Listing.js';
import {protect} from '../middleware/auth.js';
const router=Router(),populate={path:'seller',select:'name email avatar rating ratingCount'};
router.get('/',async(req,res)=>{
 const {q,category,kind,sort='newest',min,max,status='available',page=1}=req.query,filter={status};
 if(category&&category!=='All')filter.category=category;
 if(kind&&kind!=='all')filter.kind=kind;
 if(q)filter.$text={$search:q};
 if(min!==undefined||max!==undefined)filter.price={...(min!==undefined?{$gte:Number(min)}:{}),...(max!==undefined?{$lte:Number(max)}:{})};
 const sorts={newest:{createdAt:-1},priceLow:{price:1},priceHigh:{price:-1}},p=Math.max(1,Number(page)||1);
 const [items,total]=await Promise.all([Listing.find(filter).populate(populate).sort(sorts[sort]||sorts.newest).skip((p-1)*24).limit(24),Listing.countDocuments(filter)]);
 res.json({items,total,page:p,pages:Math.ceil(total/24)});
});
router.get('/mine',protect,async(req,res)=>res.json({items:await Listing.find({seller:req.user._id}).sort({createdAt:-1}).populate(populate)}));
router.get('/:id',async(req,res)=>{const item=await Listing.findByIdAndUpdate(req.params.id,{$inc:{views:1}},{new:true}).populate(populate);if(!item)return res.status(404).json({message:'Listing not found.'});res.json({item});});
router.post('/',protect,async(req,res)=>{
 const {title,description,price,category,condition,images,kind,location}=req.body;
 if(!title?.trim()||!description?.trim()||!category)return res.status(400).json({message:'Title, description and category are required.'});
 const item=await Listing.create({title,description,price:kind==='free'?0:Number(price)||0,category,condition,images:Array.isArray(images)?images.slice(0,5):[],kind:['sale','free','wanted'].includes(kind)?kind:'sale',location,seller:req.user._id});
 res.status(201).json({item:await item.populate(populate)});
});
router.patch('/:id',protect,async(req,res)=>{
 const item=await Listing.findOne({_id:req.params.id,seller:req.user._id});if(!item)return res.status(404).json({message:'Listing not found or you do not own it.'});
 for(const key of ['title','description','price','category','condition','images','status','kind','location'])if(req.body[key]!==undefined)item[key]=req.body[key];
 await item.save();res.json({item:await item.populate(populate)});
});
router.delete('/:id',protect,async(req,res)=>{const item=await Listing.findOneAndDelete({_id:req.params.id,seller:req.user._id});if(!item)return res.status(404).json({message:'Listing not found or you do not own it.'});res.json({message:'Listing deleted.'});});
export default router;