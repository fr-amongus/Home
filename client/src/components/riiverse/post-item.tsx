import { useState } from "react";
import { ReportDialog } from "./report-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { Heart, MessageSquare, Share, Bookmark, MoreHorizontal } from "lucide-react";
import { ModbotMessage } from "./modbot-message";
import { CommentItem } from "./comment-item";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Post, Comment, User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

interface PostItemProps {
  post: Post;
}

export function PostItem({ post }: PostItemProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState("");
  const [showReportDialog, setShowReportDialog] = useState(false);
  const { toast } = useToast();
  
  const { data: comments = [] } = useQuery<Comment[]>({
    queryKey: ["/api/posts", post.id, "comments"],
    queryFn: async () => {
      const res = await fetch(`/api/posts/${post.id}/comments`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });
  
  const { data: postAuthor } = useQuery<User>({
    queryKey: ["/api/users", post.userId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${post.userId}`, { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: modbotMessages = [] } = useQuery<any[]>({
    queryKey: ["/api/posts", post.id, "modbot"],
    queryFn: async () => {
      const res = await fetch(`/api/posts/${post.id}/modbot`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async (comment: { content: string }) => {
      const response = await apiRequest(
        "POST", 
        `/api/posts/${post.id}/comments`, 
        comment
      );
      return response.json();
    },
    onSuccess: () => {
      setNewComment("");
      queryClient.invalidateQueries({ queryKey: ["/api/posts", post.id, "comments"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to add comment",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    addCommentMutation.mutate({ content: newComment });
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    }
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  };

  return (
    <Card className="nintendo-card p-6">
      <CardContent className="p-0">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center">
            <AvatarWithInitials 
              name={postAuthor?.username || "User"} 
              className="w-10 h-10 mr-3"
              fallbackClassName="bg-secondary text-white" 
            />
            <div>
              <p className="font-bold text-[#333333]">{postAuthor?.username}</p>
              <p className="text-xs text-gray-500">
                Posted {formatDate(post.createdAt)}
                {post.community && ` in `}
                {post.community && (
                  <span className="text-primary">{post.community}</span>
                )}
              </p>
            </div>
          </div>
          <div className="relative">
            <button 
              className="text-gray-400 hover:text-gray-600"
              onClick={() => setShowReportDialog(true)}
            >
              <MoreHorizontal />
            </button>
            <ReportDialog
              isOpen={showReportDialog}
              onClose={() => setShowReportDialog(false)}
              postId={post.id}
              contentType="post"
            />
          </div>
        </div>
        <div className="mb-4">
          <p className="text-gray-800">{post.content}</p>
          {post.imageUrl && (
            <img 
              src={post.imageUrl} 
              alt="Post attachment" 
              className="w-full h-auto rounded-lg mt-3 mb-2" 
            />
          )}
        </div>
        <div className="flex justify-between items-center">
          <div className="flex space-x-6">
            <button className="flex items-center text-gray-500 hover:text-primary">
              <Heart className="mr-1 h-4 w-4" />
              <span>{post.likes || 0}</span>
            </button>
            <button className="flex items-center text-gray-500 hover:text-secondary">
              <MessageSquare className="mr-1 h-4 w-4" />
              <span>{comments.length}</span>
            </button>
            <button className="flex items-center text-gray-500 hover:text-green-500">
              <Share className="mr-1 h-4 w-4" />
              <span>{post.shares || 0}</span>
            </button>
          </div>
          <button className="text-gray-500 hover:text-gray-700">
            <Bookmark />
          </button>
        </div>

        {/* Comments section */}
        {(comments.length > 0 || modbotMessages.length > 0) && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h3 className="font-bold text-[#333333] mb-3">Comments</h3>
            
            {modbotMessages.map((message, index) => (
              <ModbotMessage key={`modbot-${index}`} message={message} />
            ))}

            {comments.map((comment) => (
              <CommentItem key={comment.id} comment={comment} />
            ))}
          </div>
        )}

        {/* Comment input */}
        <div className="flex mt-4">
          <AvatarWithInitials 
            name={user?.username || "User"} 
            className="w-8 h-8 mr-2"
            fallbackClassName="bg-secondary text-white" 
          />
          <div className="flex-1 flex">
            <Input 
              type="text" 
              className="w-full border border-gray-300 rounded-full px-4 py-2 text-sm" 
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddComment();
              }}
            />
            <Button 
              size="sm" 
              className="ml-2 bg-primary text-white rounded-full" 
              onClick={handleAddComment}
              disabled={addCommentMutation.isPending}
            >
              Send
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
