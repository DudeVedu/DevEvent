import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";

export async function POST(req : NextRequest) {
    try{}
    catch(e){
        console.error(e);
        return NextResponse.json({message : 'Event Creation Failed', error : e instanceof Error ? e.message : 'Unknown'})
    }
}