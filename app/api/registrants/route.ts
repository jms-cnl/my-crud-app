import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { validate } from "@/lib/validation";

export async function GET() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("registrants")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const isAdmin = !!auth.user;

  const errors = validate(body, isAdmin);
  if (Object.keys(errors).length)
    return NextResponse.json({ errors }, { status: 422 });

  const row: Record<string, string> = {
    name: body.name.trim(),
    address: body.address.trim(),
    email: body.email.trim(),
    contact_number: body.contact_number.trim(),
  };
  if (isAdmin) row.birthday = body.birthday;

  const { error } = await supabase.from("registrants").insert(row);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true }, { status: 201 });
}