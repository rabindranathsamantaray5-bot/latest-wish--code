import { supabaseAdmin } from "@/integrations/supabase/client.server";

export interface AdminUserDoc {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
  purchases: string[];
  createdAt: string;
  updatedAt: string;
  password?: string;
}

export interface AdminMediaDoc {
  id: string;
  title: string;
  url: string;
  type: "image" | "video" | "gif" | "sticker" | "icon";
  tags: string;
  attribution: string;
  createdAt: string;
  updatedAt: string;
  storage_path?: string | null;
  file_size?: number | null;
  mime_type?: string | null;
}

/**
 * ADMIN USERS
 */

export async function listAdminUsers(
  page = 1,
  limit = 50,
): Promise<{ items: AdminUserDoc[]; total: number; page: number; limit: number }> {
  // 1. Get total count (head-only, no data transferred)
  const { count: total, error: countError } = await supabaseAdmin
    .from("profiles")
    .select("*", { count: "exact", head: true });

  if (countError) throw new Error(`Database error counting profiles: ${countError.message}`);

  // 2. Fetch only the page of profiles we need
  const offset = (page - 1) * limit;
  const { data: profiles, error } = await supabaseAdmin
    .from("profiles")
    .select("id, name, created_at, updated_at")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("Error listing admin users:", error);
    throw new Error(`Database error fetching profiles: ${error.message}`);
  }

  if (!profiles || profiles.length === 0) {
    return { items: [], total: total ?? 0, page, limit };
  }

  // 3. Batch-fetch only the data for these specific user IDs
  const pageUserIds = profiles.map((p) => p.id);

  const [{ data: roles, error: rolesError }, { data: purchases, error: purchaseError }] =
    await Promise.all([
      supabaseAdmin.from("user_roles").select("user_id, role").in("user_id", pageUserIds),
      supabaseAdmin.from("purchases").select("id, user_id").in("user_id", pageUserIds),
    ]);

  if (rolesError) throw new Error(`Database error fetching roles: ${rolesError.message}`);
  if (purchaseError) throw new Error(`Database error fetching purchases: ${purchaseError.message}`);

  const roleMap = new Map((roles || []).map((r) => [r.user_id, r.role]));

  const purchasesMap = new Map<string, string[]>();
  (purchases || []).forEach((p) => {
    const list = purchasesMap.get(p.user_id) || [];
    list.push(p.id);
    purchasesMap.set(p.user_id, list);
  });

  // 4. Fetch emails only for this page's users (paginated auth API)
  let emailMap = new Map<string, string>();
  try {
    const { data, error: authError } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage: limit,
    });
    if (authError) throw authError;
    emailMap = new Map((data.users || []).map((u) => [u.id, u.email || ""]));
  } catch (authError: unknown) {
    console.error("Error fetching auth users:", authError);
    // Non-fatal: we can still show users without emails
  }

  const items = profiles.map((p) => ({
    id: p.id,
    name: p.name || "Anonymous",
    email: emailMap.get(p.id) || "",
    role: (roleMap.get(p.id) === "admin" ? "admin" : "user") as "admin" | "user",
    purchases: purchasesMap.get(p.id) || [],
    createdAt: p.created_at || new Date().toISOString(),
    updatedAt: p.updated_at || new Date().toISOString(),
  }));

  return { items, total: total ?? 0, page, limit };
}

export async function createAdminUser(body: Partial<AdminUserDoc>) {
  if (!body.email) throw new Error("Email is required");
  if (!body.password || body.password.length < 8) {
    throw new Error("A temporary password of at least 8 characters is required");
  }

  const { data: user, error } = await supabaseAdmin.auth.admin.createUser({
    email: body.email,
    password: body.password,
    email_confirm: true,
    user_metadata: { full_name: body.name || "" },
    // Only server-side Admin API calls can set app_metadata. The database
    // trigger consumes this trusted value inside the Auth insert transaction.
    app_metadata: { app_role: body.role === "admin" ? "admin" : "user" },
  });

  if (error) throw error;

  return {
    id: user.user.id,
    email: user.user.email || body.email,
    name: body.name || "",
    role: body.role || "user",
    purchases: [],
    createdAt: user.user.created_at,
    updatedAt: user.user.created_at,
  };
}

export async function updateAdminUser(id: string, body: Partial<AdminUserDoc>) {
  const updateData: any = {};
  if (body.name !== undefined) updateData.name = body.name;
  updateData.updated_at = new Date().toISOString();

  const { error: profileError } = await supabaseAdmin
    .from("profiles")
    .update(updateData)
    .eq("id", id);

  if (profileError) throw profileError;

  if (body.role) {
    const { error: deleteRoleError } = await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", id);
    if (deleteRoleError) throw deleteRoleError;
    const { error: insertRoleError } = await supabaseAdmin.from("user_roles").insert({
      user_id: id,
      role: body.role,
    });
    if (insertRoleError) throw insertRoleError;
  }

  if (body.email || body.name) {
    const authUpdate: { email?: string; user_metadata?: { full_name: string } } = {};
    if (body.email) authUpdate.email = body.email;
    if (body.name) authUpdate.user_metadata = { full_name: body.name };

    const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(id, authUpdate);
    if (authError) throw authError;
  }

  return { id, ...body };
}

export async function deleteAdminUser(id: string) {
  const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
  if (error) throw error;
  return true;
}

/**
 * ADMIN MEDIA
 */

export async function listAdminMedia(): Promise<AdminMediaDoc[]> {
  const { data, error } = await supabaseAdmin
    .from("media_library")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((m) => ({
    id: m.id,
    title: m.title || "",
    url: m.url,
    type: (m.type as any) || "image",
    tags: m.tags || "",
    attribution: m.attribution || "",
    createdAt: m.created_at || new Date().toISOString(),
    updatedAt: m.updated_at || new Date().toISOString(),
    storage_path: m.storage_path,
    file_size: m.file_size,
    mime_type: m.mime_type,
  }));
}

export async function createAdminMedia(body: Partial<AdminMediaDoc>) {
  if (!body.url) throw new Error("URL is required");

  const insertData: any = {
    url: body.url,
  };
  if (body.title !== undefined) insertData.title = body.title;
  if (body.type !== undefined) insertData.type = body.type;
  if (body.tags !== undefined) insertData.tags = body.tags;
  if (body.attribution !== undefined) insertData.attribution = body.attribution;

  // Storage fields
  if ((body as any).storage_path) insertData.storage_path = (body as any).storage_path;
  if ((body as any).file_size) insertData.file_size = (body as any).file_size;
  if ((body as any).mime_type) insertData.mime_type = (body as any).mime_type;

  const { data, error } = await supabaseAdmin
    .from("media_library")
    .insert(insertData)
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    title: data.title || "",
    url: data.url,
    type: (data.type as any) || "image",
    tags: data.tags || "",
    attribution: data.attribution || "",
    createdAt: data.created_at || new Date().toISOString(),
    updatedAt: data.updated_at || new Date().toISOString(),
    storage_path: data.storage_path,
    file_size: data.file_size,
    mime_type: data.mime_type,
  };
}

export async function updateAdminMedia(id: string, body: Partial<AdminMediaDoc>) {
  const updateData: any = {
    updated_at: new Date().toISOString(),
  };
  if (body.title !== undefined) updateData.title = body.title;
  if (body.url !== undefined) updateData.url = body.url;
  if (body.type !== undefined) updateData.type = body.type;
  if (body.tags !== undefined) updateData.tags = body.tags;
  if (body.attribution !== undefined) updateData.attribution = body.attribution;

  const { data, error } = await supabaseAdmin
    .from("media_library")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    title: data.title || "",
    url: data.url,
    type: (data.type as any) || "image",
    tags: data.tags || "",
    attribution: data.attribution || "",
    createdAt: data.created_at || new Date().toISOString(),
    updatedAt: data.updated_at || new Date().toISOString(),
  };
}

export async function deleteAdminMedia(id: string) {
  const { error } = await supabaseAdmin.from("media_library").delete().eq("id", id);

  if (error) throw error;
  return true;
}
