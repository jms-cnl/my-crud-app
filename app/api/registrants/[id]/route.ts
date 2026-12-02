import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { validate } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  const body = await request.json();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const errors = validate(body, true);
  if (Object.keys(errors).length)
    return NextResponse.json({ errors }, { status: 422 });

  const { error } = await supabase
    .from("registrants")
    .update({
      name: body.name.trim(),
      address: body.address.trim(),
      email: body.email.trim(),
      contact_number: body.contact_number.trim(),
      birthday: body.birthday,
    })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase.from("registrants").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}