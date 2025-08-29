import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getRequestContext } from "@/lib/context";
import { isSuper } from "@/lib/status";
import crypto from "node:crypto";
import { sendInviteEmail } from "@/lib/email";

export async function POST(req: Request, { params }: { params: Promise<{ company: string }> }) {
  try {
    console.log("🚀 Starting invite creation process...");
    
    const resolvedParams = await params;
    const { user, company } = await getRequestContext(resolvedParams);

    if (!user || !company) {
      console.log("❌ Unauthorized: Missing user or company");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    if (!isSuper(user.role)) {
      console.log("❌ Forbidden: User role is not super", user.role);
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await req.json()) as {
      email: string;
      role?: "EMPLOYEE" | "MANAGER" | "ADMIN" | "OWNER";
      streamIds?: string[];
    };

    console.log("📝 Creating invite for:", {
      email: body.email,
      role: body.role || "EMPLOYEE",
      companyId: company.id,
      companyName: company.name
    });

    const validStreams = body.streamIds?.length
      ? await prisma.stream.findMany({
          where: { id: { in: body.streamIds }, companyId: company.id },
          select: { id: true },
        })
      : [];
    const streamIds = validStreams.map((s) => s.id);

    const token = crypto.randomBytes(24).toString("hex");
    const hours = Number(process.env.INVITE_EXPIRY_HOURS ?? 72);
    const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

    console.log("🎫 Generated token:", token.substring(0, 8) + "...");

    const invite = await prisma.invite.create({
      data: {
        email: body.email.toLowerCase(),
        companyId: company.id,
        role: (body.role ?? "EMPLOYEE") as any,
        streamIds,
        token,
        status: "PENDING",
        expiresAt,
        invitedById: user.id,
        sentCount: 1,
        lastSentAt: new Date(),
      },
      include: { company: true },
    });

    console.log("✅ Invite created in database:", invite.id);
    console.log("📧 Attempting to send email...");

    const emailResult = await sendInviteEmail({
      to: invite.email,
      token: invite.token,
      companySlug: invite.company.slug,
      companyName: invite.company.name,
    });

    console.log("📬 Email result:", {
      success: emailResult.success,
      error: emailResult.error || "none"
    });

    if (!emailResult.success) {
      console.error("❌ Email failed but invite was created");
      return NextResponse.json(
        { 
          error: "Invite created but email failed", 
          details: emailResult.error,
          inviteId: invite.id 
        },
        { status: 500 }
      );
    }

    console.log("🎉 Invite process completed successfully");
    return NextResponse.json({ 
      ok: true, 
      inviteId: invite.id,
      email: invite.email 
    });

  } catch (error: any) {
    console.error("💥 Error in POST /invites:", error);
    console.error("Stack trace:", error.stack);
    return NextResponse.json({ 
      error: "Failed to create invite", 
      details: error.message 
    }, { status: 500 });
  }
}