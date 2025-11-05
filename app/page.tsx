"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

interface Animal {
  _id: string;
  Vd: string;
  District: string;
  Tehsil: string;
  Village: string;
  AnimalTagID: string;
  AnimalStatus: string;
  Species: string;
  Breed: string;
  AnimalAgeInYear: string;
  OwnerName: string;
}

interface ApiResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  animals: Animal[];
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<ApiResponse | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [Vd, setVd] = useState(searchParams.get("Vd") || "");
  const [Village, setVillage] = useState(searchParams.get("Village") || "");
  const [Tehsil, setTehsil] = useState(searchParams.get("Tehsil") || "");
  const [District, setDistrict] = useState(searchParams.get("District") || "");

  const limit = 10;

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (debouncedSearch) params.append("search", debouncedSearch);
      if (Vd) params.append("Vd", Vd);
      if (Village) params.append("Village", Village);
      if (Tehsil) params.append("Tehsil", Tehsil);
      if (District) params.append("District", District);

      const url = `http://localhost:3000/api/animals?${params.toString()}`;

      router.replace(`?${params.toString()}`);

      const res = await fetch(url);
      const json: ApiResponse = await res.json();
      setData(json);
    };

    fetchData();
  }, [page, debouncedSearch, Vd, Village, Tehsil, District]);

  const handleReset = () => {
    setVd("");
    setVillage("");
    setTehsil("");
    setDistrict("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6 text-blue-700">🐮 Animal Records</h1>

      {/* Search + Filters */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <input
          type="text"
          placeholder="🔍 Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="col-span-2 px-4 py-2 border rounded-lg shadow-sm"
        />
        <input
          type="text"
          placeholder="Vd"
          value={Vd}
          onChange={(e) => setVd(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        />
        <input
          type="text"
          placeholder="Village"
          value={Village}
          onChange={(e) => setVillage(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        />
        <input
          type="text"
          placeholder="Tehsil"
          value={Tehsil}
          onChange={(e) => setTehsil(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        />
        <input
          type="text"
          placeholder="District"
          value={District}
          onChange={(e) => setDistrict(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        />
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setPage(1)}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg"
        >
          Apply Filters
        </button>
        <button
          onClick={handleReset}
          className="px-5 py-2 bg-gray-400 text-white rounded-lg"
        >
          Reset
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white shadow-lg rounded-lg">
        <table className="min-w-full text-sm">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="px-4 py-2 text-left">Vd</th>
              <th className="px-4 py-2 text-left">Owner</th>
              <th className="px-4 py-2 text-left">Tag</th>
              <th className="px-4 py-2 text-left">Village</th>
              <th className="px-4 py-2 text-left">Tehsil</th>
              <th className="px-4 py-2 text-left">District</th>
              <th className="px-4 py-2 text-left">Species</th>
              <th className="px-4 py-2 text-left">Breed</th>
              <th className="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {data?.animals?.map((a) => (
              <tr key={a._id} className="border-b hover:bg-blue-50">
                <td className="px-4 py-2">{a.Vd}</td>
                <td className="px-4 py-2">{a.OwnerName}</td>
                <td className="px-4 py-2">{a.AnimalTagID}</td>
                <td className="px-4 py-2">{a.Village}</td>
                <td className="px-4 py-2">{a.Tehsil}</td>
                <td className="px-4 py-2">{a.District}</td>
                <td className="px-4 py-2">{a.Species}</td>
                <td className="px-4 py-2">{a.Breed}</td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      a.AnimalStatus === "Alive"
                        ? "bg-green-200 text-green-800"
                        : "bg-red-200 text-red-800"
                    }`}
                  >
                    {a.AnimalStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {data && data.animals.length === 0 && (
          <p className="text-center text-gray-600 p-6">No records found.</p>
        )}
      </div>

      {/* Pagination */}
      {data && (
        <div className="flex justify-center items-center gap-3 mt-6">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300"
          >
            Prev
          </button>
          <span>
            Page {data.page} / {data.totalPages}
          </span>
          <button
            disabled={page === data.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
