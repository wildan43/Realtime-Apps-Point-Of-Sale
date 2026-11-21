import { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import PaginationDataTable from "./pagination-data-table";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { LIMIT_LISTS } from "@/constants/data-table-constant";
import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

export default function DataTable({
  header,
  data,
  isLoading,
  totalPages,
  currentPage,
  currentLimit,
  onChangePage,
  onChangeLimit,
}: {
  header: string[];
  data: (string | ReactNode)[][];
  isLoading?: boolean;
  totalPages: number;
  currentPage: number;
  currentLimit: number;
  onChangePage: (page: number) => void;
  onChangeLimit: (limit: number) => void;
}) {
  return (
    <div className="w-full flex flex-col gap-4">
      {/* Table Container modern dengan border halus & rounded-2xl */}
      <div className="w-full rounded-2xl border border-border/70 bg-card shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full">
            <TableHeader className="bg-muted/40 backdrop-blur-xs border-b border-border/70">
              <TableRow className="hover:bg-transparent border-b border-border/70">
                {header.map((column, colIdx) => (
                  <TableHead
                    key={`th-${column}`}
                    className={cn(
                      "py-3.5 px-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
                      colIdx === 0 && "w-16 text-center",
                      (column.toLowerCase() === "action" ||
                        colIdx === header.length - 1) &&
                        "w-24 text-center"
                    )}
                  >
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Modern Skeleton loading animation
                Array.from({ length: Math.min(currentLimit, 5) }).map((_, idx) => (
                  <TableRow
                    key={`skeleton-${idx}`}
                    className="animate-pulse border-b border-border/40"
                  >
                    {header.map((_, colIdx) => (
                      <TableCell
                        key={`sk-${idx}-${colIdx}`}
                        className={cn(
                          "px-6 py-4",
                          colIdx === 0 && "text-center",
                          colIdx === header.length - 1 && "text-center"
                        )}
                      >
                        <div
                          className={cn(
                            "h-4 bg-muted/60 rounded-md",
                            colIdx === 0
                              ? "w-6 mx-auto"
                              : colIdx === header.length - 1
                              ? "w-8 mx-auto"
                              : "w-3/4"
                          )}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : data && data.length > 0 ? (
                data.map((row, rowIndex) => (
                  <TableRow
                    key={`tr-${rowIndex}`}
                    className="border-b border-border/40 last:border-b-0 hover:bg-[#79A396]/5 transition-colors duration-150"
                  >
                    {row.map((column, columnIndex) => (
                      <TableCell
                        className={cn(
                          "px-6 py-4 text-sm text-foreground/90 align-middle",
                          columnIndex === 0 &&
                            "w-16 text-center font-mono text-xs text-muted-foreground",
                          (header[columnIndex]?.toLowerCase() === "action" ||
                            columnIndex === header.length - 1) &&
                            "w-24 text-center"
                        )}
                        key={`tc-${rowIndex}-${columnIndex}`}
                      >
                        {column}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={header.length} className="h-44 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 py-6 text-muted-foreground">
                      <div className="size-11 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground/70">
                        <Inbox className="size-5" />
                      </div>
                      <p className="text-sm font-medium text-foreground">
                        Tidak ada data ditemukan
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Data belum tersedia atau coba sesuaikan kata kunci pencarian
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Footer controls: Limit & Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-2">
          <Label className="text-xs font-medium text-muted-foreground">
            Limit
          </Label>
          <Select
            value={currentLimit.toString()}
            onValueChange={(value) => onChangeLimit(Number(value))}
          >
            <SelectTrigger className="h-8.5 w-[76px] rounded-lg border-border/70 bg-card text-xs font-medium shadow-xs focus:ring-1 focus:ring-[#79A396]">
              <SelectValue placeholder="Limit" />
            </SelectTrigger>
            <SelectContent align="start" className="rounded-lg shadow-md">
              <SelectGroup>
                <SelectLabel className="text-xs">Limit</SelectLabel>
                {LIMIT_LISTS.map((limit) => (
                  <SelectItem
                    key={limit}
                    value={limit.toString()}
                    className="text-xs"
                  >
                    {limit}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-end">
            <PaginationDataTable
              currentPage={currentPage}
              onChangePage={onChangePage}
              totalPages={totalPages}
            />
          </div>
        )}
      </div>
    </div>
  );
}
