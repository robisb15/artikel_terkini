<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class PostController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = auth('sanctum')->user();
        $search = trim((string) $request->query('search', ''));

        $query = Post::with('user:id,name,email')->latest();

        if ($user) {
            $query->where('user_id', $user->id);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'ilike', "%{$search}%")
                    ->orWhere('content', 'ilike', "%{$search}%");
            });
        }

        $posts = $query->paginate(10)->withQueryString();

        return response()->json([
            'statusResult' => true,
            'message' => $user
                ? 'Daftar artikel milik pengguna berhasil diambil'
                : 'Daftar artikel berhasil diambil',
            'data' => $posts,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ];

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'statusResult' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $slug = Str::slug($validated['title']) . '-' . Str::lower(Str::random(6));

        $post = $request->user()->posts()->create([
            'title' => trim($validated['title']),
            'slug' => $slug,
            'content' => $validated['content'],
        ]);

        $post->load('user:id,name,email');

        return response()->json([
            'statusResult' => true,
            'message' => 'Artikel berhasil dibuat',
            'data' => $post,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $post = Post::with('user:id,name,email')->findOrFail($id);

        return response()->json([
            'statusResult' => true,
            'message' => 'Detail artikel berhasil diambil',
            'data' => $post,
        ], 200);
    }

    public function update(Request $request, Post $post): JsonResponse
    {
        if ($post->user_id !== $request->user()->id) {
            return response()->json([
                'statusResult' => false,
                'message' => 'Anda tidak berhak mengubah artikel ini',
            ], 403);
        }

        $rules = [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'content' => ['sometimes', 'required', 'string'],
        ];

        $messages = [
            'title.required' => 'Judul harus diisi',
            'title.string' => 'Judul harus berupa string',
            'title.max' => 'Judul maksimal 255 karakter',
            'content.required' => 'Konten harus diisi',
            'content.string' => 'Konten harus berupa string',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return response()->json([
                'statusResult' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        if (isset($validated['title'])) {
            $validated['title'] = trim($validated['title']);
            if ($validated['title'] !== $post->title) {
                $validated['slug'] = Str::slug($validated['title']) . '-' . Str::lower(Str::random(6));
            }
        }

        $post->update($validated);
        $post->load('user:id,name,email');

        return response()->json([
            'statusResult' => true,
            'message' => 'Artikel berhasil diperbarui',
            'data' => $post,
        ], 200);
    }

    public function destroy(Request $request, Post $post): JsonResponse
    {
        if ($post->user_id !== $request->user()->id) {
            return response()->json([
                'statusResult' => false,
                'message' => 'Anda tidak berhak menghapus artikel ini',
            ], 403);
        }

        $post->delete();

        return response()->json([
            'statusResult' => true,
            'message' => 'Artikel berhasil dihapus',
        ], 200);
    }
}
