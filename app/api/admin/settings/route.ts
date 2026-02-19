import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function POST(request: NextRequest) {
  const session = await getSession();
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const body = await request.json();
    const { customerId, userId } = session;
    
    const currentSettings = await prisma.customerSettings.findUnique({
      where: { customerId },
    });
    
    if (!currentSettings) {
      return NextResponse.json({ error: 'Settings not found' }, { status: 404 });
    }
    
    const updateData: any = {};
    const auditActions: Array<{ action: string; before: any; after: any }> = [];
    
    if (body.allowedDomain !== undefined && body.allowedDomain !== currentSettings.allowedDomain) {
      updateData.allowedDomain = body.allowedDomain;
      auditActions.push({
        action: 'domain_changed',
        before: { allowedDomain: currentSettings.allowedDomain },
        after: { allowedDomain: body.allowedDomain },
      });
    }
    
    if (body.logoUrl !== undefined && body.logoUrl !== currentSettings.logoUrl) {
      updateData.logoUrl = body.logoUrl;
      auditActions.push({
        action: 'logo_changed',
        before: { logoUrl: currentSettings.logoUrl },
        after: { logoUrl: body.logoUrl },
      });
    }
    
    if (body.contactUrl !== undefined && body.contactUrl !== currentSettings.contactUrl) {
      updateData.contactUrl = body.contactUrl;
      auditActions.push({
        action: 'contact_url_changed',
        before: { contactUrl: currentSettings.contactUrl },
        after: { contactUrl: body.contactUrl },
      });
    }
    
    const themeFields = ['bgColor', 'cardBgColor', 'accentColor', 'textPrimaryColor', 'textSecondaryColor'];
    const themeChanges: any = {};
    let themeChanged = false;
    
    themeFields.forEach(field => {
      if (body[field] !== undefined && body[field] !== (currentSettings as any)[field]) {
        updateData[field] = body[field];
        themeChanges[field] = { before: (currentSettings as any)[field], after: body[field] };
        themeChanged = true;
      }
    });
    
    if (themeChanged) {
      auditActions.push({
        action: 'theme_changed',
        before: themeChanges,
        after: themeChanges,
      });
    }
    
    if (body.defaultCurrency !== undefined && body.defaultCurrency !== currentSettings.defaultCurrency) {
      updateData.defaultCurrency = body.defaultCurrency;
      auditActions.push({
        action: 'default_currency_changed',
        before: { defaultCurrency: currentSettings.defaultCurrency },
        after: { defaultCurrency: body.defaultCurrency },
      });
    }
    
    if (body.defaultLanguage !== undefined && body.defaultLanguage !== currentSettings.defaultLanguage) {
      updateData.defaultLanguage = body.defaultLanguage;
      auditActions.push({
        action: 'default_language_changed',
        before: { defaultLanguage: currentSettings.defaultLanguage },
        after: { defaultLanguage: body.defaultLanguage },
      });
    }
    
    if (body.defaultDiscountPercent !== undefined && body.defaultDiscountPercent !== currentSettings.defaultDiscountPercent) {
      updateData.defaultDiscountPercent = parseFloat(body.defaultDiscountPercent);
      auditActions.push({
        action: 'discount_changed',
        before: { defaultDiscountPercent: currentSettings.defaultDiscountPercent },
        after: { defaultDiscountPercent: body.defaultDiscountPercent },
      });
    }
    
    if (body.karatOverrides !== undefined) {
      const currentOverrides = currentSettings.karatOverrides as any;
      const newOverrides = body.karatOverrides;
      
      if (JSON.stringify(currentOverrides) !== JSON.stringify(newOverrides)) {
        updateData.karatOverrides = newOverrides;
        auditActions.push({
          action: 'karat_overrides_changed',
          before: { karatOverrides: currentOverrides },
          after: { karatOverrides: newOverrides },
        });
      }
    }
    
    if (Object.keys(updateData).length > 0) {
      await prisma.customerSettings.update({
        where: { customerId },
        data: updateData,
      });
      
      for (const audit of auditActions) {
        await createAuditLog(customerId, userId, audit.action, audit.before, audit.after);
      }
    }
    
    const updatedSettings = await prisma.customerSettings.findUnique({
      where: { customerId },
    });
    
    return NextResponse.json({ success: true, settings: updatedSettings });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
