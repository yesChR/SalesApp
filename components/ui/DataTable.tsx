"use client";

import {useMemo, useState, type ReactNode} from "react";

import {Pagination, SearchField, Table} from "@heroui/react";

export type DataTableColumn<T> = {
  id: string;
  name: string;
  render?: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  rowsPerPage?: number;
  ariaLabel?: string;
  emptyMessage?: string;
  searchKeys?: (keyof T)[];
  searchText?: (row: T) => (string | null | undefined)[];
  searchPlaceholder?: string;
  title?: string;
  description?: string;
  toolbarExtras?: ReactNode | ((filteredRows: T[]) => ReactNode);
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  rowsPerPage = 10,
  ariaLabel = "Data table",
  emptyMessage = "Sin registros",
  searchKeys,
  searchText,
  searchPlaceholder = "Buscar…",
  title,
  description,
  toolbarExtras,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || (!searchKeys?.length && !searchText)) return rows;

    return rows.filter((row) => {
      const values = [
        ...(searchKeys?.map((key) => row[key]) ?? []),
        ...(searchText ? searchText(row) : []),
      ];

      return values.some((v) => String(v ?? "").toLowerCase().includes(q));
    });
  }, [rows, query, searchKeys, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const pages = Array.from({length: totalPages}, (_, i) => i + 1);

  const items = useMemo(() => {
    const start = (page - 1) * rowsPerPage;

    return filtered.slice(start, start + rowsPerPage).map((row) => ({id: getRowKey(row), row}));
  }, [filtered, page, rowsPerPage, getRowKey]);

  const start = filtered.length === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const end = Math.min(page * rowsPerPage, filtered.length);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
        <div className="mr-auto shrink-0">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {description && <p className="text-sm text-muted">{description}</p>}
        </div>
        {typeof toolbarExtras === "function" ? toolbarExtras(filtered) : toolbarExtras}
        {((searchKeys?.length ?? 0) > 0 || searchText) && (
          <SearchField
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            className="w-full min-w-0 max-w-56 flex-1"
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder={searchPlaceholder} />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        )}
      </div>
      <Table variant="secondary">
        <Table.ScrollContainer>
        <Table.Content aria-label={ariaLabel} className="min-w-0 md:min-w-[500px]">
          <Table.Header columns={columns}>
            {(column) => (
              <Table.Column
                isRowHeader={column.id === columns[0].id}
                className={column.align === "center" ? "text-center" : column.align === "right" ? "text-right" : undefined}
              >
                <span
                  className={`block ${
                    column.align === "center"
                      ? "mx-auto"
                      : column.align === "right"
                        ? "ml-auto"
                        : ""
                  }`}
                >
                  {column.name}
                </span>
              </Table.Column>
            )}
          </Table.Header>
          <Table.Body items={items}>
            {(item) => (
              <Table.Row>
                <Table.Collection items={columns}>
                  {(column) => (
                    <Table.Cell
                      className={
                        column.align === "center"
                          ? "text-center"
                          : column.align === "right"
                            ? "text-right"
                            : undefined
                      }
                    >
                      {column.render
                        ? column.render(item.row)
                        : String(item.row[column.id as keyof T] ?? "")}
                    </Table.Cell>
                  )}
                </Table.Collection>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Content>
        </Table.ScrollContainer>
        <Table.Footer>
          {filtered.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">{emptyMessage}</p>
          ) : (
            <Pagination size="sm">
              <Pagination.Summary>
                {start} a {end} de {filtered.length} resultados
              </Pagination.Summary>
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  isDisabled={page === 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <Pagination.PreviousIcon />
                  Anterior
                </Pagination.Previous>
              </Pagination.Item>
              {pages.map((p) => (
                <Pagination.Item key={p}>
                  <Pagination.Link isActive={p === page} onPress={() => setPage(p)}>
                    {p}
                  </Pagination.Link>
                </Pagination.Item>
              ))}
              <Pagination.Item>
                <Pagination.Next
                  isDisabled={page === totalPages}
                  onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Siguiente
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
            </Pagination>
          )}
        </Table.Footer>
      </Table>
    </div>
  );
}
