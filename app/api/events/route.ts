import connectDB from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";
import Event from "@/database/event.model";
import { v2 as cloudinary } from 'cloudinary';


export async function POST(req : NextRequest){
    try{
        await connectDB();

        const formData = await req.formData();

        let event;

        try{
            event = Object.fromEntries(formData.entries())
        }
        catch(e){
            return NextResponse.json({message: 'Invalid JSON Format Data'},{status : 400})
        }
        
        const file = formData.get('image') as File
        if(!file){
            return NextResponse.json({message: 'Image Is Required'},{status : 400})
        }

        let tags = JSON.parse(formData.get('tags') as string)
        
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const uploadResult = await new Promise( (resolve,reject)=>{
            cloudinary.uploader.upload_stream({resource_type:'image',folder:'DevEv'},
                (error,results)=>{
                    if(error) return reject(error);
                    resolve(results);
                }
            ).end(buffer);
        })

        const createdEvent = await Event.create(event);

        return NextResponse.json({message:'Event Created Successfully'},{status : 201})
    }
    catch(e){
        return NextResponse.json({message : 'Event Creation Failed',status: 400, error : e instanceof Error ? e.message : 'Unknown error occured'})
    }
}

export async function GET(){
    try{
        await connectDB();

        const events = await  Event.find().sort({createdAt : -1});

        return NextResponse.json({message : 'Events Fetched Successfully', events},{status : 200})
    }
    catch(e){
        return NextResponse.json({message : 'Failed to fetch events', error : e},{status : 400})
    }
}