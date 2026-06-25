import { Skeleton } from "../ui/skeleton";

export function LetterCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-4 rounded-2xl border border-pink-50 bg-white">
          <div className="flex items-start gap-3">
            <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="flex gap-3 pt-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export function WallPostSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-pink-50 shadow-sm overflow-hidden">
          <div className="p-4">
            <SongCardSkeleton />
          </div>
          <div className="px-4 pb-4 space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <div className="flex gap-3">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-16 ml-auto" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export function SongCardSkeleton({ compact = true }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${compact ? "p-3" : "p-4"} rounded-2xl border border-pink-50`}>
      <Skeleton className={`${compact ? "w-10 h-10" : "w-12 h-12"} rounded-xl flex-shrink-0`} />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      {compact && <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />}
    </div>
  );
}

export function SongListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <SongCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DepartmentPickerSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-24 rounded-2xl" />
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="px-5 py-6 space-y-5">
      <div className="flex flex-col items-center py-6 bg-white rounded-2xl border border-pink-50">
        <Skeleton className="w-20 h-20 rounded-full mb-3" />
        <Skeleton className="h-4 w-24 mb-2" />
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-6 w-28 mt-3 rounded-full" />
      </div>
      <div className="bg-white rounded-2xl border border-pink-50 p-4 space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
      <div className="bg-white rounded-2xl border border-pink-50 p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-xl" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="w-11 h-6 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function OpenLetterSkeleton() {
  return (
    <div className="px-5 pt-4 pb-8 space-y-4">
      <SongCardSkeleton compact={false} />
      <Skeleton className="h-56 w-full rounded-3xl" />
      <div className="flex gap-3">
        <Skeleton className="h-10 flex-1 rounded-2xl" />
        <Skeleton className="h-10 flex-1 rounded-2xl" />
        <Skeleton className="h-10 w-16 rounded-2xl ml-auto" />
      </div>
    </div>
  );
}

export function AdminStatSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="p-4 rounded-2xl border border-pink-50 bg-white space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-12" />
        </div>
      ))}
    </div>
  );
}

export function AdminQueueSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-pink-50 p-4 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-24" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-20 rounded-xl" />
            <Skeleton className="h-7 w-16 rounded-xl" />
            <Skeleton className="h-7 w-16 rounded-xl ml-auto" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReportCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-pink-50 p-4 space-y-3">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-16 w-full rounded-xl" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-20 rounded-xl" />
            <Skeleton className="h-7 w-20 rounded-xl" />
          </div>
        </div>
      ))}
    </>
  );
}

export function FloatingLettersSkeleton() {
  return (
    <div
      className="relative w-full rounded-2xl border border-pink-50 bg-gradient-to-br from-rose-50/40 via-white to-violet-50/40 overflow-hidden"
      style={{ height: 300 }}
    >
      <Skeleton className="absolute w-[47%] h-20 rounded-xl left-[1%] top-[2%]" />
      <Skeleton className="absolute w-[47%] h-20 rounded-xl left-[49%] top-[0%]" />
      <Skeleton className="absolute w-[47%] h-20 rounded-xl left-[22%] top-[34%]" />
      <Skeleton className="absolute w-[47%] h-20 rounded-xl left-[62%] top-[30%]" />
      <Skeleton className="absolute w-[47%] h-20 rounded-xl left-[3%] top-[52%]" />
      <Skeleton className="absolute w-[47%] h-20 rounded-xl left-[47%] top-[54%]" />
    </div>
  );
}

export function HomeGreetingSkeleton() {
  return (
    <div className="mb-6 space-y-2">
      <Skeleton className="h-7 w-4/5" />
      <Skeleton className="h-4 w-56" />
    </div>
  );
}

export function AdminGateSkeleton() {
  return (
    <div className="px-5 pt-4 pb-8 space-y-5">
      <Skeleton className="h-10 w-full rounded-xl" />
      <AdminStatSkeleton />
      <AdminQueueSkeleton />
    </div>
  );
}

export function ScreenHeaderSkeleton() {
  return (
    <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-4 space-y-3">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-3 w-48" />
    </div>
  );
}
