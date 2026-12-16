import {
    integer,
    serial,
    text,
    unique,
    pgTable,
    varchar,
    pgEnum,
    timestamp,
} from 'drizzle-orm/pg-core';

const memberRoleList = ['admin', 'editor', 'viewer'] as const;
const memberStatusList = ['active', 'pending', 'suspended'] as const;

const memberRoleEnum = pgEnum('member_role', [...memberRoleList]);
const memberStatusEnum = pgEnum('member_status', [...memberStatusList]);

const userSchema = pgTable('users', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    password: text('password').notNull(),
    username: varchar('username', { length: 255 }).unique().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
});

const tenantSchema = pgTable('tenants', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    sku: varchar('sku', { length: 255 }).unique().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
});

const tenantMemberSchema = pgTable(
    'tenants_members',
    {
        id: serial('id').primaryKey(),
        userId: integer('user_id')
            .references(() => userSchema.id, { onDelete: 'cascade' })
            .notNull(),
        tenantId: integer('tenant_id')
            .references(() => tenantSchema.id, { onDelete: 'cascade' })
            .notNull(),
        role: memberRoleEnum('role').notNull().default('viewer'),
        status: memberStatusEnum('status').notNull().default('pending'),
    },
    (table) => ({
        userTenantUnique: unique().on(table.userId, table.tenantId),
    }),
);

const mediaSchema = pgTable('media', {
    id: serial('id').primaryKey(),
    filename: varchar('filename', { length: 255 }).notNull(),
    storageUri: varchar('storage_uri', { length: 255 }).notNull(),
    mimeType: varchar('mime_type', { length: 255 }).notNull(),
    size: integer('size').notNull(),
    userId: integer('user_id')
        .references(() => userSchema.id, { onDelete: 'cascade' })
        .notNull(),
    tenantId: integer('tenant_id')
        .references(() => tenantSchema.id, { onDelete: 'cascade' })
        .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
});

export {
    memberRoleEnum,
    memberStatusEnum,
    userSchema,
    tenantSchema,
    tenantMemberSchema,
    memberRoleList,
    memberStatusList,
    mediaSchema,
};
