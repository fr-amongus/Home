import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { useQuery } from "@tanstack/react-query";
import { Comment, User } from "@shared/schema";

interface CommentItemProps {
  comment: Comment;
}

export function CommentItem({ comment }: CommentItemProps) {
  const { data: commentAuthor } = useQuery<User>({
    queryKey: ["/api/users", comment.userId],
  });

  return (
    <div className="flex mb-3">
      <AvatarWithInitials 
        name={commentAuthor?.username || "User"} 
        className="w-8 h-8 mr-2"
        fallbackClassName="bg-gray-200 text-gray-700" 
      />
      <div className="bg-gray-100 rounded-lg p-3 flex-1">
        <p className="font-medium text-sm text-[#333333]">{commentAuthor?.username}</p>
        <p className="text-gray-700 text-sm">{comment.content}</p>
      </div>
    </div>
  );
}
