import { baseApi } from "@/api/baseApi";
import type { ApiResponse, QueryParams, Supplier, SupplierPayload } from "@/types";

export const supplierApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSuppliers: builder.query<ApiResponse<Supplier[]>, QueryParams>({
      query: (params) => ({
        url: "/supplier",
        params: params ?? undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((supplier) => ({
                type: "Supplier" as const,
                id: supplier._id,
              })),
              { type: "Supplier" as const, id: "LIST" },
            ]
          : [{ type: "Supplier" as const, id: "LIST" }],
    }),
    createSupplier: builder.mutation<ApiResponse<Supplier>, SupplierPayload>({
      query: (body) => ({
        url: "/supplier",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Supplier", id: "LIST" }],
    }),
    updateSupplier: builder.mutation<
      ApiResponse<Supplier>,
      { id: string; body: Partial<SupplierPayload> }
    >({
      query: ({ id, body }) => ({
        url: `/supplier/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Supplier", id },
        { type: "Supplier", id: "LIST" },
        { type: "Vendor", id: "LIST" },
      ],
    }),
    deleteSupplier: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/supplier/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Supplier", id: "LIST" }],
    }),
  }),
});

export const {
  useGetSuppliersQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
} = supplierApi;
