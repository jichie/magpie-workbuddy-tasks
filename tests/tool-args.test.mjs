// tests/tool-args.test.mjs —— 原生 JSON Schema 的工具参数（非 zod 宿主）回归。
//
// 为什么要有它：magpie 的插件宿主直接收 JSON Schema 作工具参数，不需要
// @opencode-ai/plugin；只有 OpenCode 系宿主才要求它的 zod 构造器。参数声明共用一份
// 代码，所以这里钉住 JSON Schema 一侧的语义：describe → description、
// optional → 不进 required、array 的元素照样展开。

import { test } from "node:test";
import assert from "node:assert/strict";

import { _internal } from "../index.mjs";

const { plainSchema, plainArgs } = _internal;

test("JSON Schema 参数：required 只收没标 optional 的字段，describe 落到 description", () => {
  const s = plainSchema();
  const args = plainArgs({
    jobId: s.string().describe("job id"),
    maxSeconds: s.number().optional().describe("最长等待秒数"),
    uids: s.array(s.string()).optional(),
  });
  assert.deepEqual(args, {
    type: "object",
    properties: {
      jobId: { type: "string", description: "job id" },
      maxSeconds: { type: "number", description: "最长等待秒数" },
      uids: { type: "array", items: { type: "string" } },
    },
    required: ["jobId"],
  });
});

test("JSON Schema 参数：全部可选时不出 required；空参数是空对象", () => {
  const s = plainSchema();
  assert.deepEqual(plainArgs({ claim: s.boolean().optional() }), {
    type: "object",
    properties: { claim: { type: "boolean" } },
  });
  assert.deepEqual(plainArgs({}), { type: "object", properties: {} });
});
