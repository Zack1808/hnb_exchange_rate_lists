import React, { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaCaretDown, FaCaretUp } from "react-icons/fa";
import { ImArrowDown, ImArrowUp } from "react-icons/im";

import { addDays, toISODate } from "../../utils/dateUtils";
import { parseRate, sortData, type SortDirection } from "../../utils/dataUtils";

export interface TableHeader {
  title: string;
  value: string;
  isNumber: boolean;
}

export interface LinkColumn {
  targetCol: string;
  startLink: string;
  selectedDate: Date;
}

type Row = Record<string, string>;

interface TableProps {
  headers: readonly TableHeader[];
  data: Row[];
  /** Accessible name of the table; visually hidden unless `showCaption`. */
  caption: string;
  showCaption?: boolean;
  sortable?: boolean;
  sortableKeys?: readonly string[];
  filterable?: boolean;
  filterableKeys?: readonly string[];
  linkCols?: readonly LinkColumn[];
  /** Columns whose values identify a row (used as a stable React key). */
  rowKeys?: readonly string[];
}

interface SortingConfig {
  key: string | null;
  direction: SortDirection;
}

const PERCENTAGE_COLUMNS = new Set([
  "postotak_od_prosle_liste",
  "postotak_od_pocetka",
]);

const SORT_DIRECTION_LABEL: Record<SortDirection, string> = {
  asc: "uzlazno",
  desc: "silazno",
};

const DEFAULT_ROW_KEYS = ["valuta", "datum_primjene"] as const;

const HISTORY_LINK_DAYS = 10;

const Percentage: React.FC<{ value: string }> = ({ value }) => {
  const numericValue = parseRate(value);

  const isPositive = numericValue > 0;
  const isNegative = numericValue < 0;

  return (
    <span
      className={`flex items-center justify-center gap-2 ${isPositive ? "text-green-700" : isNegative ? "text-red-700" : ""}`}
    >
      {isPositive && <ImArrowUp aria-hidden="true" />}
      {isNegative && <ImArrowDown aria-hidden="true" />}
      {/* The sign keeps the direction readable without relying on colour. */}
      {isPositive ? "+" : ""}
      {value}%
    </span>
  );
};

const getHistoryUrl = (row: Row, link: LinkColumn) => {
  const params = new URLSearchParams({
    valuta: JSON.stringify([row[link.targetCol]]),
    datum_primjene_od: toISODate(
      addDays(link.selectedDate, -HISTORY_LINK_DAYS),
    ),
    datum_primjene_do: toISODate(link.selectedDate),
    prikaz: "table",
  });

  return `${link.startLink}${params.toString()}`;
};

const Table: React.FC<TableProps> = ({
  headers,
  data,
  caption,
  showCaption = false,
  sortable = false,
  sortableKeys,
  filterable = false,
  filterableKeys,
  linkCols,
  rowKeys = DEFAULT_ROW_KEYS,
}) => {
  const id = useId();
  const captionId = `${id}-caption`;
  const filterId = `${id}-filter`;

  const [filterValue, setFilterValue] = useState<string>("");
  const [sortingConfig, setSortingConfig] = useState<SortingConfig>({
    key: null,
    direction: "asc",
  });

  const linkColumnsMap = useMemo(
    () => new Map(linkCols?.map((link) => [link.targetCol, link]) ?? []),
    [linkCols],
  );

  const isSortable = (header: TableHeader) =>
    sortable && (!sortableKeys?.length || sortableKeys.includes(header.value));

  const handleSort = (header: TableHeader) => {
    setSortingConfig((prev) => ({
      key: header.value,
      // The first click sorts ascending; repeated clicks toggle.
      direction:
        prev.key === header.value && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortedHeader = headers.find(
    (header) => header.value === sortingConfig.key,
  );

  const dataForRender = useMemo((): Row[] => {
    let result = data;

    if (sortedHeader) {
      result = sortData(
        result,
        sortedHeader.value,
        sortingConfig.direction,
        sortedHeader.isNumber,
      );
    }

    const searchTerm = filterValue.trim().toLocaleLowerCase("hr");

    if (filterable && searchTerm) {
      result = result.filter((row) => {
        const values = filterableKeys
          ? filterableKeys.map((key) => row[key] ?? "")
          : Object.values(row);

        return values.some((value) =>
          value.toLocaleLowerCase("hr").includes(searchTerm),
        );
      });
    }

    return result;
  }, [
    data,
    sortedHeader,
    sortingConfig.direction,
    filterable,
    filterValue,
    filterableKeys,
  ]);

  // One polite announcement for sorting/filtering instead of a live table.
  const statusMessage = [
    sortedHeader
      ? `Sortirano po stupcu ${sortedHeader.title}, ${SORT_DIRECTION_LABEL[sortingConfig.direction]}.`
      : "",
    filterValue.trim()
      ? `Prikazano ${dataForRender.length} od ${data.length} redaka.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  const renderCellContent = (row: Row, header: TableHeader) => {
    const value = row[header.value] ?? "";
    const content = PERCENTAGE_COLUMNS.has(header.value) ? (
      <Percentage value={value} />
    ) : (
      value
    );

    const link = linkColumnsMap.get(header.value);

    if (!link) {
      return (
        <div className="flex items-center justify-center px-4 py-2 md:py-4">
          {content}
        </div>
      );
    }

    return (
      <Link
        to={getHistoryUrl(row, link)}
        className="flex items-center justify-center px-4 py-2 font-semibold text-red-700 underline underline-offset-4 outline-none hover:text-red-500 focus-visible:inset-ring-2 focus-visible:inset-ring-red-600 md:py-4"
      >
        {content}
        <span className="sr-only"> – povijest tečaja</span>
      </Link>
    );
  };

  return (
    <div className="w-full flex flex-col gap-5 mt-5 items-start">
      {filterable && (
        <div className="flex w-full flex-col gap-2">
          <label htmlFor={filterId} className="text-lg font-bold text-red-600">
            Filtriraj tablicu
          </label>
          <input
            id={filterId}
            type="search"
            value={filterValue}
            onChange={(event) => setFilterValue(event.target.value)}
            className="w-full p-2 bg-white border border-gray-400 rounded-sm text-lg text-gray-800 placeholder:text-gray-500 outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            placeholder="npr. USD, Japan, 840…"
            autoComplete="off"
          />
        </div>
      )}

      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      <div
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        className="overflow-x-auto w-full rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-red-600"
      >
        <table className="w-full min-w-max text-lg tabular-nums">
          <caption
            id={captionId}
            className={
              showCaption
                ? "mb-3 text-left text-xl font-semibold text-gray-800"
                : "sr-only"
            }
          >
            {caption}
          </caption>
          <thead>
            <tr className="divide-x divide-red-400">
              {headers.map((header, index) => {
                const isActiveSort = sortingConfig.key === header.value;

                return (
                  <th
                    key={header.value}
                    scope="col"
                    aria-sort={
                      isActiveSort
                        ? sortingConfig.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                    className={`bg-red-600 text-white font-semibold ${index === 0 ? "sticky left-0 z-10" : ""}`}
                  >
                    {isSortable(header) ? (
                      <button
                        type="button"
                        onClick={() => handleSort(header)}
                        aria-description="Stupac se može sortirati"
                        className="flex w-full min-h-6 cursor-pointer items-center justify-center gap-2 px-4 py-2 font-semibold outline-none hover:bg-red-500 focus-visible:inset-ring-4 focus-visible:inset-ring-white md:py-4"
                      >
                        {header.title}
                        {isActiveSort &&
                          (sortingConfig.direction === "asc" ? (
                            <FaCaretUp aria-hidden="true" />
                          ) : (
                            <FaCaretDown aria-hidden="true" />
                          ))}
                      </button>
                    ) : (
                      <span className="flex w-full justify-center px-4 py-2 md:py-4">
                        {header.title}
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {dataForRender.map((row) => (
              <tr
                key={rowKeys.map((key) => row[key]).join("|")}
                className="divide-x divide-gray-300 odd:bg-gray-200 even:bg-gray-50"
              >
                {headers.map((header, index) =>
                  index === 0 ? (
                    <th
                      key={header.value}
                      scope="row"
                      className="sticky left-0 z-10 bg-inherit font-normal"
                    >
                      {renderCellContent(row, header)}
                    </th>
                  ) : (
                    <td key={header.value}>{renderCellContent(row, header)}</td>
                  ),
                )}
              </tr>
            ))}

            {dataForRender.length === 0 && (
              <tr>
                <td
                  colSpan={headers.length}
                  className="bg-gray-50 px-4 py-6 text-center text-gray-700"
                >
                  {filterValue.trim()
                    ? `Nema rezultata za „${filterValue.trim()}”.`
                    : "Nema podataka za prikaz."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
