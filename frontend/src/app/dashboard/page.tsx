"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  // State Input Form
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("draft");
  const [categoryID, setCategoryID] = useState(1);
  const [formSubmitLoading, setFormSubmitLoading] = useState(false);

  const fetchPosts = async () => {
    const token = localStorage.getItem("token");
    if (!token || token === "undefined") {
      router.push("/login");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/posts", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal mengambil data");
      setPosts(data.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [router]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
  };

  const resetForm = () => {
    setTitle(""); setSlug(""); setContent(""); setStatus("draft"); setCategoryID(1);
    setIsEditing(false); setEditId(null); setIsModalOpen(false);
  };

  // Fungsi Submit (Tambah & Edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitLoading(true);
    const token = localStorage.getItem("token");

    const url = isEditing 
      ? `http://localhost:8080/api/posts/${editId}` 
      : "http://localhost:8080/api/posts";
    
    const method = isEditing ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title, slug, content, status, category_id: Number(categoryID),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan artikel");

      resetForm();
      fetchPosts();
      alert(isEditing ? "Artikel berhasil diperbarui!" : "Artikel berhasil ditambahkan!");
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setFormSubmitLoading(false);
    }
  };

  // Fungsi Buka Form Edit
  const openEditModal = (post: any) => {
    setTitle(post.Title);
    setSlug(post.Slug);
    setContent(post.Content);
    setStatus(post.Status);
    setCategoryID(post.CategoryID);
    setEditId(post.ID);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // Fungsi Hapus Artikel
  const handleDelete = async (id: number) => {
    if (!window.confirm("Yakin ingin menghapus artikel ini?")) return;
    
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:8080/api/posts/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Gagal menghapus artikel");
      }

      fetchPosts();
      alert("Artikel berhasil dihapus!");
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  if (loading) return <div className="p-10 text-center">Memuat data...</div>;

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">
      <aside className="w-64 bg-slate-900 text-white flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-blue-400">rAi CMS</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <a href="#" className="flex items-center space-x-3 bg-blue-600 text-white px-4 py-3 rounded-lg shadow">
            <span className="font-medium">Artikel</span>
          </a>
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold">Keluar</button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm border-b px-8 py-5 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Artikel</h1>
          <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow"
          >
            Tulis Artikel
          </button>
        </header>

        <div className="p-8 flex-1 overflow-auto">
          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase">Judul Artikel</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {posts.map((post) => (
                  <tr key={post.ID} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{post.Title}</div>
                      <div className="text-sm text-gray-500">{post.Slug}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${post.Status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {post.Status === 'published' ? 'Terbit' : 'Draf'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium">
                      <button onClick={() => openEditModal(post)} className="text-blue-600 hover:text-blue-900 mr-4">Edit</button>
                      <button onClick={() => handleDelete(post.ID)} className="text-red-600 hover:text-red-900">Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* MODAL FORM */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="text-xl font-bold">{isEditing ? "Edit Artikel" : "Tulis Artikel Baru"}</h3>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 font-bold text-xl">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <input type="text" value={title} onChange={handleTitleChange} placeholder="Judul" className="w-full px-3 py-2 border rounded-lg text-gray-900" required />
              <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug" className="w-full px-3 py-2 border bg-gray-50 rounded-lg text-gray-900" required />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" value={categoryID} onChange={(e) => setCategoryID(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-gray-900" required />
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-gray-900">
                  <option value="draft">Draf</option>
                  <option value="published">Terbit</option>
                </select>
              </div>
              <textarea rows={6} value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-gray-900" required />
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={resetForm} className="px-4 py-2 border rounded-lg text-gray-700">Batal</button>
                <button type="submit" disabled={formSubmitLoading} className="px-5 py-2 bg-blue-600 text-white rounded-lg">
                  {formSubmitLoading ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}